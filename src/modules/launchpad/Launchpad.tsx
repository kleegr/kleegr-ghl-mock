/** The setup guide. What's done is read from what really stands in the account; a button leads to the page where it's done. */
import { useMemo, useState } from 'react';
import { CalendarDays, CheckCircle2, ChevronDown, ChevronUp, Circle, CreditCard, FileText, Filter, Globe2, GitBranch, Mail, MessageCircle, MessagesSquare, Package, Phone, Play, Send, Share2, ShoppingCart, Star, Sun, UserPlus, Users, Workflow, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { useGo } from '@/components/shell/useGo';
import { usePagePath } from '@/components/shell/useShell';
import { useStore, type StoreState } from '@/store/useStore';
import { cx } from '@/utils';

interface Job { id: string; icon: LucideIcon; title: string; line: string; clip: string; button: string; to: string; done: (s: StoreState) => boolean }
const PARTS: { id: string; label: string; icon: LucideIcon; jobs: Job[] }[] = [
  { id: 'foundation', label: 'Foundational setup', icon: Sun, jobs: [
    { id: 'contact', icon: UserPlus, title: 'Create a new contact', line: 'Add your first contact effortlessly and begin building meaningful engagement right away.', clip: 'Add a Contact', button: 'Add a contact', to: '/contacts?tab=contacts', done: (s) => s.contacts.length > 0 },
    { id: 'import', icon: Users, title: 'Import and engage with all your contacts instantly', line: 'Import your existing contacts from various platforms and start engaging with them immediately. Bring all your audience into one place and kickstart your outreach.', clip: 'Import Contacts', button: 'Import contacts', to: '/contacts?tab=imports', done: (s) => s.contacts.length > 20 },
    { id: 'funnel', icon: Filter, title: 'Generate new leads with a high-converting funnel', line: 'Set up a high-converting funnel and form to capture leads efficiently. Optimize your lead generation and grow your customer base.', clip: 'Launch a Funnel', button: 'Set up a funnel', to: '/sites?tab=funnels', done: () => false },
    { id: 'channels', icon: MessageCircle, title: 'Set up multi-channel communication & start engaging in minutes', line: 'Connect your email, SMS, and phone services in minutes and start multi-channel communication. Improve your response rates and customer engagement quickly.', clip: 'Connect Channels', button: 'Open Phone System', to: '/settings/phones', done: (s) => s.messages.some((m) => m.direction === 'outbound') },
    { id: 'campaign', icon: Mail, title: 'Launch your first campaign to drive engagement', line: 'Design and send your first email campaign to engage your contacts. Promote your services, stay top of mind, and drive conversions with targeted emails.', clip: 'Send a Campaign', button: 'Create campaign', to: '/marketing/email?tab=emails', done: () => false },
    { id: 'calendar', icon: CalendarDays, title: 'Let customers book a time by themselves', line: 'Set up a calendar with your hours and share the link. Every booking lands on your calendar with a reminder.', clip: 'Set Up a Calendar', button: 'Open calendars', to: '/calendars?tab=settings', done: (s) => s.appointments.length > 0 },
  ] },
  { id: 'marketing', label: 'Marketing & lead generation', icon: Send, jobs: [
    { id: 'social', icon: Share2, title: 'Manage all your social media posts in one place', line: 'Set up the social planner to schedule and manage all your social media posts. Maintain a consistent presence across platforms like Facebook, Instagram, and more.', clip: 'Setup Social Planner', button: 'Setup Social Planner', to: '/marketing/email?tab=social', done: () => false },
    { id: 'form', icon: FileText, title: 'Build a lead capture form', line: 'Create a form with your own questions, and every answer becomes a contact with a follow-up.', clip: 'Create Your First Form', button: 'Create form', to: '/sites?tab=forms', done: (s) => s.forms.length > 0 },
    { id: 'reviews', icon: Star, title: 'Start collecting customer reviews', line: 'Ask for a review after a job is done, by text or email, and answer all of them in one place.', clip: 'Launch Review Requests', button: 'Open reviews', to: '/reputation?tab=requests', done: (s) => s.reviews.length > 0 },
  ] },
  { id: 'sales', label: 'Sales & conversations', icon: MessagesSquare, jobs: [
    { id: 'pipeline', icon: GitBranch, title: 'Customize your opportunity pipeline', line: 'Set the steps a deal goes through, from the first call until it is won.', clip: 'Build a Pipeline', button: 'Open pipelines', to: '/opportunities?tab=pipelines', done: (s) => s.pipelines.length > 0 },
    { id: 'answer', icon: Phone, title: 'Never miss a call or a message', line: 'Calls, texts, emails and WhatsApp stand in one inbox, and a missed call gets a text by itself.', clip: 'Your Inbox', button: 'Open conversations', to: '/conversations', done: (s) => s.conversations.length > 0 },
    { id: 'workflow', icon: Workflow, title: 'Publish a follow-up workflow', line: 'Take a ready one or say what should happen. It follows up by itself, day and night.', clip: 'Automate Follow-up', button: 'Open workflows', to: '/automations?tab=workflows', done: (s) => s.workflows.some((w) => w.status === 'published') },
  ] },
  { id: 'website', label: 'Website & monetization', icon: Globe2, jobs: [
    { id: 'site', icon: Globe2, title: 'Put your website online', line: 'Build it yourself or say what you do, and the AI builds the first one.', clip: 'Build a Website', button: 'Open websites', to: '/sites?tab=websites', done: (s) => s.pages.some((p) => p.published) },
    { id: 'pay', icon: CreditCard, title: 'Get paid online', line: 'Send an invoice with a pay button and see in the same minute that it is paid.', clip: 'Send an Invoice', button: 'Open invoices', to: '/payments?tab=invoices', done: (s) => s.invoices.some((i) => i.status === 'paid') },
  ] },
  { id: 'shop', label: 'Ecommerce', icon: ShoppingCart, jobs: [
    { id: 'products', icon: Package, title: 'Add your products and services', line: 'With prices, so they stand ready on estimates, invoices and your store.', clip: 'Add Products', button: 'Open products', to: '/payments?tab=products', done: (s) => s.products.length > 0 },
    { id: 'store', icon: ShoppingCart, title: 'Open your online store', line: 'Customers order and pay by themselves, and every order makes a contact.', clip: 'Open a Store', button: 'Open stores', to: '/sites?tab=stores', done: () => false },
  ] },
];

export function Launchpad() {
  const s = useStore(), go = useGo(), [part, setPart] = useState('foundation'), [open, setOpen] = useState('funnel'), now = PARTS.find((p) => p.id === part)!;
  usePagePath('Launchpad');
  const done = useMemo(() => new Set(now.jobs.filter((j) => j.done(s)).map((j) => j.id)), [now, s]), share = Math.round((done.size / now.jobs.length) * 100);
  return (
    <div className="min-h-full bg-surface px-5 py-5" data-tour="launchpad.page">
      <div className="grid gap-x-10 gap-y-6 lg:grid-cols-[256px_minmax(0,1fr)]">
        <aside>
          <h1 className="text-15 font-medium text-ink">Setup Guide</h1>
          <nav aria-label="Setup guide" className="mt-6 rounded-lg bg-surface-sunken p-1">{PARTS.map((p) => <button key={p.id} type="button" aria-current={p.id === part ? 'true' : undefined} onClick={() => { setPart(p.id); setOpen(p.jobs.find((j) => !j.done(s))?.id ?? ''); }} className={cx('flex h-[37px] w-full items-center gap-2.5 whitespace-nowrap rounded px-3 text-left text-sm font-semibold', p.id === part ? 'bg-surface text-brand-link' : 'text-ink-gray hover:text-ink')}><p.icon size={17} className="shrink-0" />{p.label}</button>)}</nav>
        </aside>
        <section className="min-w-0">
          <p className="text-15 font-medium text-ink">Hey {s.account.owner.split(' ')[0]}, here's your personalized setup list with everything you need to get started.</p>
          <p className="mt-6 text-13 text-ink-gray">Your {now.label} Progress.</p>
          <div className="mt-2 flex items-center gap-3"><div role="progressbar" aria-label={now.label} aria-valuenow={share} aria-valuemin={0} aria-valuemax={100} className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#ebebeb]"><div className="h-full rounded-full bg-brand transition-[width]" style={{ width: `${share}%` }} /></div><span className="text-sm text-ink-strong">{share}%</span></div>
          <div className="mt-6 divide-y divide-line rounded-lg border border-line">
            {now.jobs.map((j) => { const is = done.has(j.id), on = open === j.id; return (
              <article key={j.id} data-id={j.id} className={cx(on && 'bg-surface-behind')}>
                <button type="button" aria-expanded={on} onClick={() => setOpen(on ? '' : j.id)} className="flex w-full items-start gap-4 px-5 pb-4 pt-5 text-left"><j.icon size={18} className="mt-px shrink-0 text-ink-gray" /><span className="min-w-0 flex-1"><span className={cx('block text-sm font-medium', is ? 'text-ink' : 'text-brand-link')}>{j.title}</span><span className="mt-1 block max-w-[700px] text-13 leading-[18px] text-ink-gray">{j.line}</span></span><span className={cx('flex shrink-0 items-center gap-1.5 text-xs font-semibold', is ? 'text-good' : 'text-ink-gray')}>{is ? <CheckCircle2 size={17} /> : <Circle size={17} className="text-line-strong" />}{is ? '100%' : '0%'}</span>{on ? <ChevronUp size={16} className="shrink-0 text-ink-gray" /> : <ChevronDown size={16} className="shrink-0 text-ink-gray" />}</button>
                {on && <div className="flex flex-wrap items-end justify-between gap-4 pb-5 pl-14 pr-5"><div><p className="mb-2 text-13 font-medium text-ink">Watch the Tutorial</p><button type="button" onClick={() => go(j.to)} aria-label={`${j.clip}: see it`} className="relative block h-[74px] w-[118px] overflow-hidden rounded-md bg-gradient-to-br from-[#1b1035] via-[#5b1f4d] to-[#f0835a] p-2.5 text-left text-11 font-semibold leading-[14px] text-white">{j.clip}<span className="absolute bottom-2 left-2.5 grid h-5 w-5 place-items-center rounded-full bg-black/80"><Play size={9} fill="currentColor" /></span></button></div><Button onClick={() => go(j.to)}>{j.button}</Button></div>}
              </article>); })}
          </div>
        </section>
      </div>
    </div>
  );
}
