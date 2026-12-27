/** "Joel asks for 7." What a caller wants on something he has with us already, with the yes to press. */
import { Check, Phone, PhoneIncoming } from 'lucide-react';
import type { Call, ID } from '@/types';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { callOut } from './call';
import { isOpen, sayNo, sayYes } from './mine';

const button = 'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md px-3 text-13 font-semibold';
export function AskCard({ call, className }: { call: Call; className?: string }) {
  const a = call.ask, first = useStore((s) => s.contacts.find((c) => c.id === call.contactId)?.firstName) || 'He', open = useStore((s) => isOpen(call, s)), there = useStore((s) => (a?.wish && a.row && a.field ? s.lists.find((l) => l.id === a.list)?.rows.find((r) => r.id === a.row)?.values[a.field] : undefined)); if (!a) return null; const no = a.done ? a.done === 'no' : there !== undefined && Number(there) !== a.to; // pressed on the line itself
  if (!open) return <p className={cx('flex items-center gap-2 rounded-lg bg-good-soft px-3 py-2 text-sm text-ink', no && 'bg-surface-sunken', className)}><Check size={16} className={cx('shrink-0', no ? 'text-ink-gray' : 'text-good')} />{no ? `Not this time, ${first} knows it` : a.call || a.no === 'call' ? 'Taken care of' : `Yes, and ${first} knows it`}</p>;
  return (
    <div data-tour="call.ask" data-id={call.id} className={cx('flex animate-in flex-wrap items-center gap-x-4 gap-y-2.5 rounded-lg border border-brand-line bg-brand-soft px-3 py-2.5 text-sm text-ink', className)}>
      <span className="min-w-0 flex-1 basis-44"><b className="block font-semibold">{a.words}</b>{a.under && <span className="block text-13 text-ink-muted">{a.under}</span>}</span>
      <span className="flex flex-wrap gap-2">
        <button type="button" data-press="yes" className={cx(button, 'bg-brand text-white hover:opacity-90')} onClick={() => { sayYes(call.id); if (a.call) void callOut(call.contactId, { about: a.under ?? a.words }); }}>{a.call && <Phone size={14} />}{a.yes ?? 'Say yes'}</button>
        <button type="button" className={cx(button, 'border border-line-strong bg-surface text-ink-strong hover:bg-surface-sunken')} onClick={() => { sayNo(call.id, a.no === 'call'); if (a.no === 'call') void callOut(call.contactId, { about: a.under ?? a.words }); }}>{a.call ? 'It\'s settled' : a.no === 'call' ? `Call ${first}` : 'Not possible'}</button>
      </span>
    </div>
  );
}
/** Everything that waits for a yes, on top of the trade's own page. What stands on its own line already isn't said twice. */
export function Asks({ but }: { but?: ID[] }) {
  const calls = useStore((s) => s.calls), contacts = useStore((s) => s.contacts), all = useStore(), l = calls.filter((c) => c.ask && !c.ask.done && !c.ask.wish && isOpen(c, all) && !but?.includes(c.ask.row ?? '')).slice(0, 3); if (!l.length) return null;
  return (
    <section data-tour="special.asks" aria-label="Waits for your yes" className="space-y-2 rounded-xl border border-line bg-surface p-3 shadow-xs">
      {l.map((c) => { const p = contacts.find((x) => x.id === c.contactId); return <div key={c.id} className="flex items-start gap-3"><span className="mt-2.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-soft text-brand-link" title={`${p?.firstName ?? ''} ${p?.lastName ?? ''} called`}><PhoneIncoming size={16} /></span><AskCard call={c} className="flex-1" /></div>; })}
    </section>
  );
}
