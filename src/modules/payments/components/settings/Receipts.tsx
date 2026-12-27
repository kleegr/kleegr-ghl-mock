import type { ReactNode } from 'react';
import { paymentsOf, receiptWords } from '@/store/money';
import { useStore } from '@/store/useStore';
import { FIELD, Label, Toggle } from '../parts';
import { Write, Written } from './Write';

/** One page of Commerce Settings: a white card with its name on top. */
export const Card = ({ title, line, children }: { title: string; line?: string; children: ReactNode }) => <section className="rounded-lg border border-line bg-surface p-6 shadow-card"><h2 className="text-lg font-semibold text-ink">{title}</h2>{line && <p className="mt-1 max-w-[640px] text-sm text-ink-muted">{line}</p>}<div className="mt-5 space-y-6">{children}</div></section>;
/** A field with its explanation between the name and the box, as the real one has it. */
export const Long = ({ text, line, must, children }: { text: string; line?: string; must?: boolean; children: ReactNode }) => <label className="block max-w-[565px]"><span className="block text-sm font-medium text-ink">{text}{must && <span className="text-bad"> *</span>}</span>{line && <span className="mt-1 block text-sm text-ink-muted">{line}</span>}<span className="mt-1.5 block">{children}</span></label>;

export function Receipts() {
  const r = useStore((s) => s.commerce.receipts), set = useStore((s) => s.setCommerce), account = useStore((s) => s.account), v = useStore((s) => s.invoices.find((x) => x.status === 'paid' && s.contacts.some((c) => c.id === x.contactId))), c = useStore((s) => s.contacts.find((x) => x.id === v?.contactId)), put = (p: Partial<typeof r>) => set('receipts', p);
  const pay = v && paymentsOf(v).slice(-1)[0], look = v && c && pay && receiptWords(r, account, c, v, { ...pay, receipt: `${r.prefix}-${r.start}` });
  return (
    <Card title="Receipts">
      <Toggle label="Enable automatic sales receipts for payments" on={r.on} onChange={(on) => put({ on })} tour="payments.receipts" />
      <Long text="Title" must><input value={r.title} onChange={(e) => put({ title: e.target.value })} className={FIELD} /></Long>
      <div className="grid gap-5 sm:grid-cols-2">
        <Label text="Receipt prefix" must hint="Prefix to be used while generating all receipts"><input value={r.prefix} onChange={(e) => put({ prefix: e.target.value.replace(/[\d\s]/g, '') })} className={FIELD} /></Label>
        <Label text="Receipt start number" must hint="Define the number to be used when creating the first receipt. The number will automatically increment with each receipt created"><input type="number" min="1" step="1" value={r.start} onChange={(e) => put({ start: Math.max(1, Math.round(Number(e.target.value)) || 1) })} className={FIELD} /></Label>
      </div>
      <Long text="From Name" line="Name used while sending receipt notifications. If left blank, business name will be used"><input value={r.fromName} placeholder="From Name" onChange={(e) => put({ fromName: e.target.value })} className={FIELD} /></Long>
      <Long text="From Email" line="Email address used while sending receipt notifications. If left blank, business email will be used"><input type="email" value={r.fromEmail} placeholder="From Email" onChange={(e) => put({ fromEmail: e.target.value })} className={FIELD} /></Long>
      <Long text="Subject" must><input value={r.subject} onChange={(e) => put({ subject: e.target.value })} className={FIELD} /></Long>
      <div className="max-w-[565px]"><span className="block text-sm font-medium text-ink">Message<span className="text-bad"> *</span></span><div className="mt-1.5"><Write label="Message" value={r.words} set={(words) => put({ words })} /></div><span className="mt-1 block text-xs text-ink-gray">These fill in by themselves: {'{first}'}, {'{name}'}, {'{amount}'}, {'{for}'}, {'{number}'}, {'{invoice}'}, {'{business}'}</span></div>
      {look && <div data-tour="payments.receiptLook"><p className="mb-1.5 text-sm font-medium text-ink">{r.on ? `This is what ${c.firstName} ${c.lastName} would get` : 'Nothing goes out while this is off'}</p><div className={r.on ? 'max-w-[565px] rounded-lg border border-line' : 'max-w-[565px] rounded-lg border border-line opacity-50'}><p className="border-b border-line bg-surface-sunken px-4 py-2.5 text-sm font-medium text-ink">{look.subject}</p><div className="px-4 py-3.5 text-sm leading-6 text-ink-muted"><Written text={look.rich} /></div></div></div>}
    </Card>
  );
}
