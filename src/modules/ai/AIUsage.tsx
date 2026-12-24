/** AI Usage: what the AI used this month, for what, and the limit where it stops. */
import { useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { usePagePath } from '@/components/shell/useShell';
import { usedAi } from '@/store/ai';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { OverTime } from './OverTime';

const two = (n: number) => `$${n.toFixed(2)}`;
export function AIUsage() {
  const u = useStore((s) => s.aiUsage), setLimit = useStore((s) => s.setAiLimit), [open, setOpen] = useState(false), [words, setWords] = useState(''); usePagePath('AI Usage');
  const all = usedAi(u), share = u.limit ? Math.min(1, all / u.limit) : 1, stopped = all >= u.limit, first = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1).toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
  const change = () => { setWords(String(u.limit)); setOpen(true); }, save = () => { const n = Number(words.replace(/[^\d.]/g, '')); if (words.trim() && Number.isFinite(n)) { setLimit(n); setOpen(false); } };
  return (
    <div data-tour="usage.page" className="min-h-full bg-surface-sunken px-6 pb-10 pt-6">
      <h1 className="text-xl font-semibold text-ink">AI usage</h1>
      <div className={cx('mt-4 flex flex-wrap items-center gap-3.5 rounded-xl border p-4', stopped ? 'border-[#fecaca] bg-bad-soft' : 'border-brand-line bg-[#f5f8ff]')}><span className={cx('grid h-9 w-9 shrink-0 place-items-center rounded-lg text-white', stopped ? 'bg-bad' : 'bg-brand')}><SlidersHorizontal size={17} /></span><div className="min-w-0 flex-1"><p className="text-sm font-semibold text-ink">{stopped ? 'The limit is reached, the AI stopped' : `The AI stops at ${two(u.limit)} this month`}</p><p className="text-13 text-ink-muted">At the limit, AI stops until you raise it or it resets on {first}.</p></div><Button className="rounded-lg" onClick={change} data-tour="usage.setLimit">{stopped ? 'Raise it' : 'Change limit'}</Button></div>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-line bg-surface p-4"><p className="text-13 font-medium text-ink">Plan</p><p className="mt-2 text-xl font-medium text-ink">Pay as you go</p><p className="mt-1 text-13 text-ink-gray">Billed by use</p></div>
        <div className="rounded-xl border border-line bg-surface p-4"><p className="text-13 font-medium text-ink">Usage this month</p><p className="mt-2 text-xl font-medium text-ink">{two(all)}</p><span className="mt-2.5 block h-1.5 overflow-hidden rounded-full bg-line" role="img" aria-label={`${Math.round(share * 100)} percent of the limit`}><span className={cx('block h-full rounded-full', share > 0.85 ? 'bg-bad' : 'bg-brand')} style={{ width: `${share * 100}%` }} /></span></div>
        <div className="rounded-xl border border-line bg-surface p-4"><p className="flex justify-between text-13 font-medium text-ink">Spending limit<button type="button" onClick={change} className="font-semibold text-brand-link hover:underline">Change</button></p><p className="mt-2 text-xl font-medium text-ink">{two(u.limit)}</p><p className="mt-1 text-13 text-ink-gray">{stopped ? 'Nothing left' : `${two(u.limit - all)} left`}</p></div>
      </div>
      <OverTime />
      <Modal open={open} onClose={() => setOpen(false)} title="Set limit" size="sm" footer={<><Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={save} disabled={!words.trim()} data-tour="usage.save">Save</Button></>}><label className="block text-sm font-medium text-ink">The most the AI may use in a month<span className="mt-1.5 flex items-center gap-2"><span className="text-base text-ink-gray">$</span><input autoFocus inputMode="decimal" value={words} onChange={(e) => setWords(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && save()} className="field h-10" /></span></label><p className="mt-3 text-13 leading-5 text-ink-gray">At the limit, AI stops until you raise it or it resets on the 1st. The phone rings at your place and chats wait in the inbox.</p></Modal>
    </div>
  );
}
