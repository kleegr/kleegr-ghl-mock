/** "View consent": what he agreed to, when and where. */
import { Check, X } from 'lucide-react';
import type { ID } from '@/types';
import { useStore } from '@/store/useStore';
import { OldFoot, Win } from '@/components/ui/Pop';
import { phoneWords } from '@/components/talk/channels';
import { fullName } from '@/utils';
import { consentOf } from '../consent';

export function ConsentWindow({ id, onClose }: { id: ID; onClose: () => void }) {
  const s = useStore(), a = s.appointments.find((x) => x.id === id), c = s.contacts.find((x) => x.id === a?.contactId), x = a && consentOf(s, a); if (!a || !c) return null;
  const line = (on: boolean, what: string, to: string, gone: boolean) => <p className="flex min-h-[52px] items-center gap-3 border-b border-line px-4 py-2 text-sm last:border-0"><span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full ${on && !gone ? 'bg-good-soft text-good' : 'bg-[#f2f4f7] text-ink-gray'}`}>{on && !gone ? <Check size={14} /> : <X size={14} />}</span><span className="min-w-0 flex-1"><b className="block font-medium text-ink">{what}</b><span className="block truncate text-13 text-ink-gray">{to}</span></span><span className={on && !gone ? 'text-good' : 'text-ink-gray'}>{gone ? 'Taken back since' : on ? 'Agreed' : 'Not asked'}</span></p>;
  return (
    <Win title="Consent" line={`${fullName(c)}, ${a.title}`} width={520} tour="calendars.consent" onClose={onClose} footer={<OldFoot main onClick={onClose}>Close</OldFoot>}>
      {!x ? <p className="py-6 text-center text-sm text-ink-gray">Nothing is written down for this customer.</p> : <>
        <div className="rounded-lg border border-line">{line(x.texts, 'Texts', phoneWords(c.phone) || 'No number', x.off.includes('texts'))}{line(x.emails, 'Emails', c.email || 'No email', x.off.includes('emails'))}</div>
        <dl className="mt-4 space-y-3 text-sm">{[['Agreed on', new Date(x.at).toLocaleString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })], ['Where', x.where], ['The words', x.words]].map(([k, v]) => <div key={k}><dt className="text-13 text-ink-gray">{k}</dt><dd className="text-ink">{v}</dd></div>)}</dl></>}
    </Win>);
}
