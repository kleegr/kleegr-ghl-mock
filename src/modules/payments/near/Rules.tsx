/** What holds for every bill: the tax, how many days one has to pay, a late fee, a tip, receipts. On top a job of a thousand dollars shows what it makes. */
import { Switch } from '@/modules/automations/shared';
import { Round, WIDE } from '@/modules/automations/near/bits';
import '@/modules/automations/near/near.css';
import { weekday } from '@/data/hours';
import { usd } from '@/store/base';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { Count } from './bits';

const STEPS = [0, 7, 10, 14, 21, 30, 45, 60];
export function Rules() {
  const g = useStore((s) => s.commerce), bill = useStore((s) => s.account.billing) ?? {}, s = useStore.getState(), tax = g.taxes.find((t) => t.auto && t.rate > 0), one = tax ?? g.taxes[0] ?? { id: 'tax_1', name: 'Sales tax', rate: 8.375, auto: false }, days = bill.dueDays ?? 14, put = (x: Partial<typeof bill>) => s.setAccount({ billing: { ...useStore.getState().account.billing, ...x } });
  const sum = Math.round(1000 * (1 + (tax?.rate ?? 0) / 100) * 100) / 100, less = [...STEPS].reverse().find((n) => n < days), more = STEPS.find((n) => n > days), due = new Date(weekday(Date.now() + days * 864e5)).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), late = bill.late;
  const row = (name: string, line: string, on: boolean, turn: (y: boolean) => void) => <div key={name} className="flex min-h-[56px] items-center gap-2 border-t border-line pl-4 pr-2"><p className="min-w-0 flex-1"><span className={cx('block truncate text-[17px] font-semibold leading-[22px]', on ? 'text-ink' : 'text-ink-gray')}>{name}</span><span className="block truncate text-[14px] leading-[18px] text-ink-muted">{line}</span></p><span className="near-switch"><Switch on={on} onChange={turn} label={name} /></span></div>;
  return (
    <div data-real data-tour="payments.nearRules" className="bg-surface" style={{ width: WIDE }}>
      <p className="px-4 pt-3.5 text-[17px] leading-6 text-ink-muted">A job of $1,000 is on the bill</p>
      <p className="flex items-baseline gap-2.5 px-4 pb-2.5 text-[42px] font-semibold leading-[50px] tracking-[-0.02em] text-ink"><Count n={sum} /><span key={due} className="near-turn text-[17px] font-medium tracking-normal text-ink-muted">due {days ? due : 'today'}</span></p>
      <div className="flex min-h-[62px] items-center gap-2 border-t border-line px-3"><Round less label="Fewer days to pay" on={() => less !== undefined && put({ dueDays: less })} off={less === undefined} /><p className="min-w-0 flex-1 text-center text-ink"><b key={days} className="near-turn text-[26px] font-semibold tabular-nums">{days}</b><span className="ml-1.5 text-[17px] font-medium">days to pay</span></p><Round label="More days to pay" on={() => more !== undefined && put({ dueDays: more })} off={more === undefined} /></div>
      {row(one.name, `${one.rate}%`, !!tax, (y) => s.setCommerce('taxes', g.taxes.length ? g.taxes.map((t) => ({ ...t, auto: t.id === one.id ? y : false })) : [{ ...one, auto: y }]))}
      {row('Late fee', late ? `${late.percent ? `${late.amount}%` : usd(late.amount)} after ${late.days} days` : '5% after 7 days', !!late, (y) => put({ late: y ? { amount: 5, percent: true, days: 7 } : undefined }))}
      {row('Customers can add a tip', bill.tips ? 'on every bill' : 'off', !!bill.tips, (y) => put({ tips: y || undefined }))}
    </div>
  );
}
