/** What goes out by itself for this bill, and when: his reminders, the automation for late ones, the late fee, the card once more. */
import { CreditCard, Bell, Workflow as Rule, Percent, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { aheadOf, failing, triesOf } from '@/store/moneyDeep';
import { useStore } from '@/store/useStore';
import type { ID } from '@/types';
import { Box, Toggle } from '../components/parts';
import { cash, day } from '../lib/words';

const ICON: Record<string, LucideIcon> = { reminder: Bell, rule: Rule, fee: Percent, card: CreditCard, bill: CreditCard };
export function Ahead({ id }: { id: ID }) {
  const s = useStore(), v = s.invoices.find((x) => x.id === id); if (!v || v.status === 'paid' || v.order) return null; const l = aheadOf(s, v), bad = failing(v), last = v.fail?.over === 'gave up';
  return (
    <Box title="What goes out by itself">
      <div className="space-y-3.5" data-tour="payments.ahead">
        {(bad || last) && <p className="rounded-lg bg-bad-soft px-3 py-2.5 text-sm font-medium text-bad" data-tour="payments.failed">The card didn't go through, {cash(v.total)}. {last ? `Tried ${v.fail!.tries.length + 1} times${v.stoppedAt ? ', it\'s cancelled' : ''}.` : `Tried ${v.fail!.tries.length + 1 === 1 ? 'once' : `${v.fail!.tries.length + 1} times`}, ${triesOf(s.commerce.repeats, v).filter((x) => !x.done).length} to go.`}</p>}
        {v.status === 'draft' && l.length > 0 && <p className="text-sm text-ink-muted">Once it's sent:</p>}
        {l.length ? <ul className="space-y-2.5">{l.slice(0, 5).map((x, i) => { const I = ICON[x.by]; return <li key={i} className="flex items-center gap-3 text-sm"><I size={16} className="shrink-0 text-ink-gray" /><span className="min-w-0 flex-1 text-ink">{x.words}</span><span className="shrink-0 text-ink-gray">{day(x.at)}</span></li>; })}</ul> : !last && <p className="text-sm text-ink-muted">{v.quiet ? 'Nothing. Reminders are off for this one.' : 'Nothing. You remind by hand.'}</p>}
        {bad && <div className="flex gap-2"><Button size="sm" variant="secondary" data-tour="payments.tryCard" onClick={() => s.tryCard(id)}>Try the card now</Button><Button size="sm" variant="secondary" data-tour="payments.cardWorks" onClick={() => s.tryCard(id, true)}>He has a new card</Button></div>}
        <Toggle label="Reminders for this invoice" on={!v.quiet} onChange={(on) => s.updateInvoice(id, { quiet: on ? undefined : true })} tour="payments.quiet" />
      </div>
    </Box>
  );
}
