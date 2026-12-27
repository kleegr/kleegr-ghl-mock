/** AI Usage: what the AI used this month, for what, and the limit where it stops. */
import { useState } from 'react';
import { Check, SlidersHorizontal, X } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { usePagePath } from '@/components/shell/useShell';
import { usedAi } from '@/store/ai';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { OverTime } from './OverTime';

const two = (n: number) => `$${n.toFixed(2)}`;
export function AIUsage() {
  const u = useStore((s) => s.aiUsage), setLimit = useStore((s) => s.setAiLimit), [open, setOpen] = useState(false), [words, setWords] = useState(''), [hint, setHint] = useState(true), [plan, setPlan] = useState(false); usePagePath('AI Usage');
  const all = usedAi(u), stopped = all >= u.limit, first = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1).toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
  const change = () => { setWords(String(u.limit)); setOpen(true); }, save = () => { const n = Number(words.replace(/[^\d.]/g, '')); if (words.trim() && Number.isFinite(n)) { setLimit(n); setOpen(false); } };
  return (
    <div data-tour="usage.page" className="min-h-full bg-surface-sunken px-6 pb-10 pt-6">
      <h1 className="pt-3 text-[21px] font-semibold leading-8 text-ink">AI usage</h1>
      <div className={cx('mt-2.5 flex flex-wrap items-center gap-3 rounded-xl border px-4 py-3', !hint && !stopped && 'hidden', stopped ? 'border-[#fecaca] bg-bad-soft' : 'border-brand-line bg-[#f5f8ff]')}><span className={cx('grid h-9 w-9 shrink-0 place-items-center rounded-lg text-white', stopped ? 'bg-bad' : 'bg-brand')}><SlidersHorizontal size={17} /></span><div className="min-w-0 flex-1"><p className="text-sm font-semibold text-ink">{stopped ? 'The limit is reached, the AI stopped' : `The AI stops at ${two(u.limit)} this month`}</p><p className="text-13 text-ink-muted">At the limit, AI stops until you raise it or it resets on {first}.</p></div><Button className="rounded-lg" onClick={change} data-tour="usage.setLimit">{stopped ? 'Raise it' : 'Change limit'}</Button>{!stopped && <button type="button" aria-label="Take it away" onClick={() => setHint(false)} className="grid h-8 w-8 place-items-center rounded-md text-ink-gray hover:bg-line"><X size={17} /></button>}</div>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {([['Plan', 'Pay as you go', <button key="p" type="button" data-tour="usage.plan" onClick={() => setPlan(true)} className="font-semibold text-brand-link hover:underline">Upgrade plan</button>], ['Usage this month', two(all), null], ['Spending limit', two(u.limit), <button key="b" type="button" onClick={change} className="font-semibold text-brand-link hover:underline">Change</button>]] as const).map(([a, b, c]) => <div key={a} className="min-h-[99px] rounded-xl border border-line bg-surface px-4 pt-[22px]"><p className="flex justify-between text-xs font-medium text-ink">{a}{c}</p><p className="mt-3 text-xl font-medium text-ink">{b}</p></div>)}
      </div>
      <OverTime />
      <Modal open={plan} onClose={() => setPlan(false)} title="Your AI plan" size="md" footer={<Button onClick={() => setPlan(false)}>Got it</Button>}><div data-tour="usage.planWindow" className="space-y-4 text-sm leading-6 text-ink"><p>Now you're on <b className="font-semibold">Pay as you go</b>: every part of the AI is open, and you pay for what it really does.</p><ul className="space-y-2">{['Ask AI, for you and your people', 'Agents for the chats and for the phone', 'Managed Agents and scheduled answers', 'Writing: posts, emails, pages, pictures', 'A limit for the month, and it stops there'].map((w) => <li key={w} className="flex items-start gap-2.5"><Check size={16} className="mt-1 shrink-0 text-good" />{w}</li>)}</ul><p className="rounded-lg bg-surface-sunken px-4 py-3 text-ink-muted">This month it used {two(all)}. Whether another plan is better for you, and what it costs, our team tells you. They look at your calls and your chats first.</p></div></Modal>
      <Modal open={open} onClose={() => setOpen(false)} title="Set limit" size="sm" footer={<><Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={save} disabled={!words.trim()} data-tour="usage.save">Save</Button></>}><label className="block text-sm font-medium text-ink">The most the AI may use in a month<span className="mt-1.5 flex items-center gap-2"><span className="text-base text-ink-gray">$</span><input autoFocus inputMode="decimal" value={words} onChange={(e) => setWords(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && save()} className="field h-10" /></span></label><p className="mt-3 text-13 leading-5 text-ink-gray">At the limit, AI stops until you raise it or it resets on the 1st. The phone rings at your place and chats wait in the inbox.</p></Modal>
    </div>
  );
}
