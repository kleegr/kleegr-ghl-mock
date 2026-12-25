/** What else is connected. Connect turns into Manage; nothing here opens another site. */
import { useState, type ReactNode } from 'react';
import { Bot, CalendarDays, Calculator, Camera, ClipboardList, CreditCard, EllipsisVertical, FileSpreadsheet, Link2, Mail, MessageCircle, MessagesSquare, Search, SlidersHorizontal, Star, ThumbsUp, Video, Webhook, type LucideIcon } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { usePagePath } from '@/components/shell/useShell';
import { useGo } from '@/components/shell/useGo';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { cx } from '@/utils';
import { Find, Flip, Note, Sheet, Sign } from './ui';
import { usePref } from './usePref';
import { AskedCard } from '@/modules/linked/cards';
import type { AskedIn } from '@/modules/linked/asked';

interface App { id: string; name: string; line: string; sign: LucideIcon; color: string; /** Where its things stand in here. */ to: string; does: string; /** An AI app he already has: he asks there, the answer comes from here. */ ai?: AskedIn }
export const APPS: App[] = [
  { id: 'calendar', name: 'Google Calendar', line: 'Your calendar and this one stay in step. What stands there is taken here too.', sign: CalendarDays, color: '#1a73e8', to: '/calendars', does: 'Keep both calendars in step' },
  { id: 'google', name: 'Google', line: 'Gmail, Drive and Sheets, reviews of your business and your ads on Google.', sign: Search, color: '#34a853', to: '/reputation', does: 'Bring in the reviews' },
  { id: 'facebook', name: 'Facebook', line: 'Leads from your ads, messages and comments come in here, and you answer from here.', sign: ThumbsUp, color: '#1877f2', to: '/conversations', does: 'Answer messages from here' },
  { id: 'instagram', name: 'Instagram', line: 'Messages and comments stand in your inbox, and automations can start from them.', sign: Camera, color: '#d6336c', to: '/conversations', does: 'Answer messages from here' },
  { id: 'whatsapp', name: 'WhatsApp', line: 'Your own number, with groups and voice notes, beside texts and emails.', sign: MessageCircle, color: '#1fa855', to: '/settings/whatsapp', does: 'Show the chats in Conversations' },
  { id: 'payments', name: 'Payments and Checkout', line: 'Cards, checks and bank payments on invoices, forms and payment links.', sign: CreditCard, color: '#4f46e5', to: '/payments', does: 'Take cards on invoices' },
  { id: 'quickbooks', name: 'QuickBooks', line: 'Invoices and payments go over by themselves, so nothing gets typed twice.', sign: Calculator, color: '#2ca01c', to: '/payments', does: 'Send paid invoices over' },
  { id: 'outlook', name: 'Outlook', line: 'Mail and calendar from Microsoft, for the ones who work there.', sign: Mail, color: '#0f6cbd', to: '/calendars', does: 'Keep mail and calendar in step' },
  { id: 'claude', name: 'Claude', line: 'Ask about your customers, your calendar and your bills in the AI app you already use.', sign: Bot, color: '#344054', to: '/calendars', does: 'Let it put somebody into the calendar', ai: 'Claude' },
  { id: 'chatgpt', name: 'ChatGPT', line: 'Ask about your customers, your calendar and your bills in the AI app you already use.', sign: Bot, color: '#101828', to: '/calendars', does: 'Let it put somebody into the calendar', ai: 'ChatGPT' },
  { id: 'zoom', name: 'Zoom', line: 'Every appointment that needs one gets its own link, in the text and in the calendar.', sign: Video, color: '#2d8cff', to: '/calendars', does: 'Make a link for each meeting' },
  { id: 'leads', name: 'Google Lead Ads', line: 'Somebody fills in the form under your ad and stands on your board in seconds.', sign: Star, color: '#f29900', to: '/opportunities', does: 'Put new leads on the board' },
  { id: 'linkedin', name: 'LinkedIn', line: 'Leads from your LinkedIn forms become contacts here.', sign: ClipboardList, color: '#0a66c2', to: '/contacts', does: 'Make a contact of each lead' },
  { id: 'sheets', name: 'Google Sheets', line: 'New rows in a sheet become contacts, and what happens here goes back into the sheet.', sign: FileSpreadsheet, color: '#188038', to: '/automations', does: 'Read new rows' },
  { id: 'slack', name: 'Slack', line: 'Your team hears in a channel when something big happens.', sign: MessagesSquare, color: '#611f69', to: '/automations', does: 'Tell the team about new deals' },
  { id: 'webhook', name: 'Webhooks', line: 'Anything else that can send or take data, step by step in an automation.', sign: Webhook, color: '#475467', to: '/automations', does: 'Take data from outside' },
];

export function Apps() {
  usePagePath('Integrations'); const s = useStore(), [q, setQ] = useState(''), [open, setOpen] = useState<App | null>(null), w = q.trim().toLowerCase(), on = (id: string) => s.connections.some((c) => c.id === id && c.on), list = APPS.filter((a) => !w || `${a.name} ${a.line}`.toLowerCase().includes(w));
  const connect = (a: App) => { s.setConnection(a.id, true); s.pushToast({ title: `${a.name} is connected`, variant: 'success' }); };
  return (
    <Sheet>
      <h1 className="sr-only" data-tour="integrations.page">Integrations</h1>
      <div className="flex justify-end"><Find value={q} onChange={setQ} placeholder="Search Integrations" className="!w-72 max-w-full" /></div>
      <div data-tour="settings.configSection"><div data-tour="integrations.cards" className="mt-4 grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(270px,1fr))]">
        {list.map((a) => { const I = a.sign, yes = on(a.id); return (
          <section key={a.id} data-id={a.id} aria-label={a.name} className="flex flex-col rounded-lg border border-line bg-surface shadow-card">
            <header className="flex h-[62px] items-center gap-3 border-b border-line px-4"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-white" style={{ background: a.color }}><I size={19} strokeWidth={1.8} /></span><h2 className="min-w-0 flex-1 truncate text-base font-semibold text-ink">{a.name}</h2>{yes && <Sign label={`More about ${a.name}`} onPress={() => setOpen(a)}><EllipsisVertical size={16} /></Sign>}</header>
            <p className="min-h-[84px] flex-1 px-4 py-3 text-sm leading-5 text-ink-strong">{a.line}</p>
            <div className="border-t border-line p-4"><Mark on={a.id === 'outlook'}><button data-tour="settings.addConfig" aria-label={`${yes ? 'Manage' : 'Connect'} ${a.name}`} onClick={() => (yes ? setOpen(a) : connect(a))} className={cx('flex h-9 w-full items-center justify-center gap-3 rounded border text-sm font-semibold hover:bg-surface-sunken', yes ? 'border-good/40 text-good' : 'border-brand-line text-brand-link')}>{yes ? <SlidersHorizontal size={15} /> : <Link2 size={15} />}{yes ? 'Manage' : 'Connect'}</button></Mark></div>
          </section>); })}
      </div></div>
      {list.length === 0 && <p className="py-16 text-center text-sm text-ink-gray">Not in the list. Ask the team, most things can be connected.</p>}
      {open && <Manage a={open} onClose={() => setOpen(null)} />}
    </Sheet>
  );
}
const Mark = ({ on, children }: { on: boolean; children: ReactNode }) => (on ? <div data-tour="integrations.connectOutlook">{children}</div> : <>{children}</>);
function Manage({ a, onClose }: { a: App; onClose: () => void }) {
  const s = useStore(), go = useGo(), [does, setDoes] = usePref(`app.${a.id}`, true), [tell, setTell] = usePref(`app.${a.id}.tell`, true);
  return (
    <Modal open onClose={onClose} size="sm" title={a.name} footer={<><Button variant="secondary" className="mr-auto !text-bad" onClick={() => { s.setConnection(a.id, false); s.pushToast({ title: `${a.name} is off`, variant: 'info' }); onClose(); }}>Disconnect</Button><Button variant="secondary" onClick={() => { onClose(); go(a.to); }}>See it in here</Button><Button onClick={onClose}>Done</Button></>}>
      <Note>{a.ai ? 'It reads what you may see yourself. It can\'t send, delete or move money.' : `Connected as ${s.account.name}.`}</Note>
      {a.ai && <div className="mt-3 overflow-hidden rounded-xl border border-line"><AskedCard app={a.ai} /></div>}
      <div className="mt-2"><Flip on={does} onFlip={() => setDoes(!does)} label={a.does} /><Flip on={tell} onFlip={() => setTell(!tell)} label="Tell me when it stops working" /></div>
    </Modal>
  );
}
