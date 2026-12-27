/** What else is connected. Connect opens both sides, his Kleegr and the other program, and something of his goes over (Both.tsx); nothing here opens another site. */
import { useEffect, useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Bot, CalendarCheck, CalendarDays, Calculator, Camera, ClipboardCheck, ClipboardList, CreditCard, EllipsisVertical, FileSpreadsheet, FileText, KanbanSquare, Link2, ListChecks, Mail, MailPlus, MessageCircle, MessagesSquare, Music2, NotebookPen, Palette, Scale, Search, ShoppingBag, ShoppingCart, SlidersHorizontal, SquareCheckBig, Star, Table2, ThumbsUp, Users, Video, Webhook, Wrench, type LucideIcon } from 'lucide-react';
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
import { nobodyKnows, programOf, PROGRAMS } from '@/data/industries/programs';
import { Both, useBoth } from './Both';
import { books_on, SCENES } from './bothSides';

interface App { id: string; name: string; line: string; sign: LucideIcon; color: string; /** Where its things stand in here. */ to: string; does: string; /** The names in the list of programs this card is for, when they're others than its own. */ is?: string[]; /** An AI app he already has: he asks there, the answer comes from here. */ ai?: AskedIn }
/** Its own sentence out of the list. `keeps`: Kleegr has the same itself, and here he looks for his: what's true when he keeps it. */
function say(name: string, keeps = false) { const x = PROGRAMS.find((p) => p.name === name)!; return (keeps && x.keep ? x.keep : x.line).replace(/^Yes[.,] */, '').replace(/^./, (c) => c.toUpperCase()); }
export const APPS: App[] = [
  { id: 'calendar', name: 'Google Calendar', line: 'A booking here shows up there, and what\'s busy there is taken here.', sign: CalendarDays, color: '#1a73e8', to: '/calendars', does: 'Keep both calendars in step' },
  { id: 'google', is: ['Gmail', 'Google Drive', 'Google reviews', 'Google Contacts'], name: 'Google', line: 'Gmail, Drive and Sheets, reviews of your business and your ads on Google.', sign: Search, color: '#34a853', to: '/reputation', does: 'Bring in the reviews' },
  { id: 'facebook', name: 'Facebook', line: 'Leads from your ads, messages and comments come in here, and you answer from here.', sign: ThumbsUp, color: '#1877f2', to: '/conversations', does: 'Answer messages from here' },
  { id: 'instagram', name: 'Instagram', line: 'Messages and comments stand in your inbox, and automations can start from them.', sign: Camera, color: '#d6336c', to: '/conversations', does: 'Answer messages from here' },
  { id: 'whatsapp', name: 'WhatsApp', line: 'Your own number, with groups and voice notes, beside texts and emails.', sign: MessageCircle, color: '#1fa855', to: '/settings/whatsapp', does: 'Show the chats in Conversations' },
  { id: 'payments', is: ['Stripe', 'PayPal', 'Square', 'Authorize.net', 'NMI'], name: 'Payments and Checkout', line: 'Cards, checks and bank payments on invoices, forms and payment links.', sign: CreditCard, color: '#4f46e5', to: '/payments', does: 'Take cards on invoices' },
  { id: 'quickbooks', is: ['QuickBooks Online'], name: 'QuickBooks', line: 'Your bills go over by themselves, and so does what gets paid on them here.', sign: Calculator, color: '#2ca01c', to: '/payments?tab=books', does: 'Send every bill over by itself' },
  { id: 'outlook', is: ['Outlook mail', 'Outlook calendar'], name: 'Outlook', line: 'Mail and calendar from Microsoft, for the ones who work there.', sign: Mail, color: '#0f6cbd', to: '/calendars', does: 'Keep mail and calendar in step' },
  { id: 'claude', name: 'Claude', line: 'Ask about your customers, your calendar and your bills in the AI app you already use.', sign: Bot, color: '#344054', to: '/calendars', does: 'Let it put somebody into the calendar', ai: 'Claude' },
  { id: 'chatgpt', name: 'ChatGPT', line: 'Ask about your customers, your calendar and your bills in the AI app you already use.', sign: Bot, color: '#101828', to: '/calendars', does: 'Let it put somebody into the calendar', ai: 'ChatGPT' },
  { id: 'zoom', name: 'Zoom', line: 'Every appointment that needs one gets its own link, in the text and in the calendar.', sign: Video, color: '#2d8cff', to: '/calendars', does: 'Make a link for each meeting' },
  { id: 'leads', is: ['Google ads'], name: 'Google Lead Ads', line: 'Somebody fills in the form under your ad and stands on your board in seconds.', sign: Star, color: '#f29900', to: '/opportunities', does: 'Put new leads on the board' },
  { id: 'linkedin', name: 'LinkedIn', line: 'Leads from your LinkedIn forms become contacts here.', sign: ClipboardList, color: '#0a66c2', to: '/contacts', does: 'Make a contact of each lead' },
  { id: 'sheets', name: 'Google Sheets', line: 'New rows in a sheet become contacts, and what happens here goes back into the sheet.', sign: FileSpreadsheet, color: '#188038', to: '/automations', does: 'Read new rows' },
  { id: 'slack', name: 'Slack', line: 'Your team hears in a channel when something big happens.', sign: MessagesSquare, color: '#611f69', to: '/automations', does: 'Tell the team about new deals' },
  { id: 'webhook', is: ['Zapier, Make'], name: 'Webhooks', line: 'Anything else that can send or take data, step by step in an automation.', sign: Webhook, color: '#475467', to: '/automations', does: 'Take data from outside' },
  // the ones people look for on the real page too. The line under each is the list's own true sentence
  { id: 'shopify', name: 'Shopify', line: say('Shopify'), sign: ShoppingBag, color: '#4d7c0f', to: '/payments?tab=orders', does: 'Bring in customers, orders and products' },
  { id: 'woocommerce', name: 'WooCommerce', line: say('WooCommerce'), sign: ShoppingCart, color: '#7f54b3', to: '/payments?tab=orders', does: 'Bring in customers, orders and products' },
  { id: 'xero', name: 'Xero', line: say('Xero'), sign: Calculator, color: '#0e7490', to: '/payments?tab=books', does: 'Send every bill over by itself' },
  { id: 'wave', name: 'Wave', line: say('Wave'), sign: Calculator, color: '#1d4ed8', to: '/payments?tab=books', does: 'Send every bill over by itself' },
  { id: 'clio', name: 'Clio', line: say('Clio'), sign: Scale, color: '#1e3a8a', to: '/contacts', does: 'Bring in the clients' },
  { id: 'housecall', name: 'Housecall Pro', line: say('Housecall Pro'), sign: Wrench, color: '#0369a1', to: '/automations', does: 'Start something here when a job is finished' },
  { id: 'calendly', name: 'Calendly', line: say('Calendly', true), sign: CalendarCheck, color: '#2563eb', to: '/calendars', does: 'Bring in the bookings from there' },
  { id: 'tiktok', name: 'TikTok', line: say('TikTok'), sign: Music2, color: '#111827', to: '/conversations', does: 'Answer messages from here' },
  { id: 'hubspot', name: 'HubSpot', line: say('HubSpot'), sign: Users, color: '#c2410c', to: '/contacts', does: 'Start something here by itself' },
  { id: 'klaviyo', name: 'Klaviyo', line: say('Klaviyo', true), sign: MailPlus, color: '#27272a', to: '/marketing/email?tab=emails', does: 'Start something here by itself' },
  { id: 'canva', name: 'Canva', line: say('Canva'), sign: Palette, color: '#7c3aed', to: '/marketing/email?tab=social', does: 'Bring your designs over' },
  { id: 'monday', name: 'Monday.com', line: say('Monday.com'), sign: KanbanSquare, color: '#b91c1c', to: '/automations', does: 'Open a line on your board' },
  { id: 'asana', name: 'Asana', line: say('Asana', true), sign: SquareCheckBig, color: '#be123c', to: '/productivity', does: 'Start something here by itself' },
  { id: 'clickup', name: 'ClickUp', line: say('ClickUp', true), sign: ListChecks, color: '#6d28d9', to: '/productivity', does: 'Start something here by itself' },
  { id: 'notion', name: 'Notion', line: say('Notion'), sign: NotebookPen, color: '#3f3f46', to: '/automations', does: 'Start something here by itself' },
  { id: 'airtable', name: 'Airtable', line: say('Airtable'), sign: Table2, color: '#b45309', to: '/automations', does: 'Start something here by itself' },
  { id: 'jotform', name: 'Jotform', line: say('Jotform', true), sign: ClipboardCheck, color: '#0f766e', to: '/sites?tab=forms', does: 'Start something here by itself' },
  { id: 'typeform', name: 'Typeform', line: say('Typeform', true), sign: FileText, color: '#334155', to: '/sites?tab=forms', does: 'Start something here by itself' },
  { id: 'googleforms', name: 'Google Forms', line: say('Google Forms', true), sign: ClipboardList, color: '#673ab7', to: '/sites?tab=forms', does: 'Start something here by itself' },
];

export function Apps() {
  usePagePath('Integrations'); const s = useStore(), [ask] = useSearchParams(), want = ask.get('q') ?? '', [q, setQ] = useState(want), [open, setOpen] = useState<App | null>(null), w = q.trim().toLowerCase(), on = (id: string) => s.connections.some((c) => c.id === id && c.on), list = APPS.filter((a) => !w || `${a.name} ${(a.is ?? []).join(' ')} ${a.line}`.toLowerCase().includes(w)), /** He looks for one that isn't on the page: what's true about it. */ known = w && !list.length ? programOf(q) : undefined;
  useEffect(() => setQ(want), [want]);
  const connect = (a: App) => { s.setConnection(a.id, true); books_on(a.id, true); if (SCENES[a.id] || a.ai) setOpen(a); else s.pushToast({ title: `${a.name} is connected`, variant: 'success' }); }, shown = useBoth((b) => b.app);
  // an order plays one: its window comes up by itself
  useEffect(() => { const a = shown && APPS.find((x) => x.id === shown); if (a) setOpen((o) => o ?? a); }, [shown]);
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
      {list.length === 0 && <div className="mx-auto max-w-[460px] py-16 text-center">{known && <p className="mb-1 text-base font-semibold text-ink">{known.name}</p>}<p className="text-base text-ink-strong">{known ? known.line : `Not in this list. ${nobodyKnows().line.split('. ')[0]}.`}</p></div>}
      {open && <Manage a={open} onClose={() => setOpen(null)} />}
    </Sheet>
  );
}
const Mark = ({ on, children }: { on: boolean; children: ReactNode }) => (on ? <div data-tour="integrations.connectOutlook">{children}</div> : <>{children}</>);
function Manage({ a, onClose }: { a: App; onClose: () => void }) {
  const s = useStore(), go = useGo(), [does, setDoes] = usePref(`app.${a.id}`, true), [tell, setTell] = usePref(`app.${a.id}.tell`, true);
  return (
    <Modal open onClose={onClose} size={SCENES[a.id] ? 'lg' : 'sm'} title={a.name} footer={<><Button variant="secondary" className="mr-auto !text-bad" onClick={() => { s.setConnection(a.id, false); books_on(a.id, false); s.pushToast({ title: `${a.name} is off`, variant: 'info' }); onClose(); }}>Disconnect</Button><Button variant="secondary" onClick={() => { onClose(); go(a.to); }}>See it in here</Button><Button onClick={onClose}>Done</Button></>}>
      <Note>{a.ai ? 'It reads what you may see yourself. It can\'t send, delete or move money.' : programOf(a.is?.[0] ?? a.name)?.state === 'team' ? 'Our team switches this one on with you. This is how it runs then.' : `Connected as ${s.account.name}.`}</Note>
      {a.ai && <div className="mt-3 overflow-hidden rounded-xl border border-line"><AskedCard app={a.ai} /></div>}
      <Both app={a.id} name={a.name} color={a.color} I={a.sign} />
      <div className="mt-2"><Flip on={does} onFlip={() => setDoes(!does)} label={a.does} /><Flip on={tell} onFlip={() => setTell(!tell)} label="Tell me when it stops working" /></div>
    </Modal>
  );
}
