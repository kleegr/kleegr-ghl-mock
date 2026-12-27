import { trade } from '@/data/industries/fits';
import { REAL } from '@/data/real';
import { isFresh } from '@/data/which';
import {
  Activity, AppWindow, BarChart3, CircleDollarSign, ClipboardList, FileBarChart, GitBranch, MessageSquare, Monitor, PieChart, ReceiptText, Bell, BriefcaseBusiness, FileClock, MessageSquareText, MessagesSquare, Mic, Puzzle, RadioTower, Upload, Wand2, BookOpen, Bot, Boxes, Braces, Briefcase, Building2, Calendar, CircleDashed, Clock,
  Contact, CreditCard, FileCheck2, Gift, ShoppingBag, TicketPercent, FileSignature, FileText, FolderOpen, FormInput, Gauge, Globe, GraduationCap, Handshake,
  Headset, Home, Import, Inbox, LayoutPanelTop, Link2, ListChecks, Mail, Megaphone, MessageCircle, MonitorSmartphone,
  Newspaper, Package, Palette, Phone, Presentation, QrCode, Receipt, Repeat, Rocket, ScrollText,
  Settings, Share2, ShoppingCart, Sparkles, Star, Store, Target, Ticket, Timer, Video,
  Users, Workflow, Wrench, LineChart, KeyRound, LayoutGrid, FlaskConical, UserSearch, PanelTop, Radar, LayoutTemplate, Brush, SquareCheckBig, type LucideIcon, CircleUserRound,
} from 'lucide-react';
import { IdCard } from './icons';

/** One page in the menu. `path` may carry `?tab=`, which opens that part of the page. */
export interface NavPage {
  label: string;
  path: string;
  icon?: LucideIcon;
  /** data-tour mark of the row */
  tour?: string;
  tag?: 'Beta' | 'New';
  /** Pages inside this one: unfold under it. */
  children?: NavPage[];
  /** The page belongs to another group; this row is only a way there. */
  alias?: boolean;
  /** Stays out of the menu: not built yet, or not in the real menu today. Take this away the moment the page is there. */
  soon?: boolean;
}

export interface NavGroup {
  id: string;
  label: string;
  icon: LucideIcon;
  tour: string;
  tag?: 'Beta' | 'New';
  /** A group without pages opens this right away (Dashboard). */
  path?: string;
  pages: NavPage[];
  /** Made by Kleegr itself: stands below the others, after a line. */
  own?: boolean;
  /** Its pages stand side by side on top of the page (Bar.tsx), not in a second column: a press on the group opens the first one. */
  bar?: boolean;
}

/** Tasks and Help desk stand under CRM too. Opened from Productivity they keep its top navigation, and the address says so. */
export const inBar = (path: string): string => `${path}?app=on`;
export const isInBar = (search: string): boolean => new URLSearchParams(search).get('app') === 'on';

/**
 * The menu of today's Kleegr: a few groups, each opens a second column with its
 * pages. Order and words follow the real one.
 */
export const NAV: NavGroup[] = [
  { id: 'dashboard', label: 'Dashboard', icon: Gauge, tour: 'nav.dashboard', path: '/', pages: [] },
  {
    id: 'ai', label: 'AI', icon: Sparkles, tour: 'nav.ai',
    pages: [
      { label: 'Ask AI', path: '/ask-ai', icon: MessageSquareText, tour: 'nav.askAi' },
      { label: 'Managed Agents', path: '/ai/managed', icon: Bot },
      { label: 'AI Studio', path: '/ai-studio', icon: Wand2, tour: 'nav.aiStudio' },
      { label: 'Voice AI', path: '/ai/voice', icon: Mic },
      { label: 'Conversation AI', path: '/ai/conversation', icon: MessagesSquare, tour: 'nav.aiAgents' },
      { label: 'Content AI', path: '/ai/content', icon: FileText },
      { label: 'Agent Logs', path: '/ai/logs', icon: ScrollText },
      { label: 'Agent Health', path: '/ai/health', icon: Activity },
      { label: 'Agent Templates', path: '/ai/templates', icon: LayoutTemplate },
      { label: 'Knowledge Base', path: '/ai/knowledge', icon: BookOpen },
      { label: 'Creator Studio', path: '/creator-studio', icon: Brush, tag: 'Beta' },
      { label: 'AI Usage', path: '/ai/usage', icon: Gauge },
    ],
  },
  {
    id: 'field', label: 'Field Services', icon: Wrench, tour: 'nav.fieldServices', tag: 'Beta',
    pages: [
      { label: 'Home', path: '/field-services', icon: Home },
      {
        label: 'Schedule', path: '/field-services/schedule', icon: Calendar,
        children: [
          { label: 'Calendar view', path: '/field-services/schedule' },
          { label: 'List view', path: '/field-services/visits' },
        ],
      },
      { label: 'Requests', path: '/field-services/requests', icon: Inbox },
      { label: 'Estimates', path: '/field-services/estimates', icon: FileText },
      { label: 'Jobs', path: '/field-services/jobs', icon: ClipboardList },
      { label: 'Invoices', path: '/field-services/invoices', icon: Receipt },
      { label: 'Timesheets', path: '/field-services/timesheets', icon: Clock },
      { label: 'Services & staff', path: '/field-services/services', icon: Users },
      { label: 'Field Services Settings', path: '/field-services/settings', icon: Settings },
    ],
  },
  {
    id: 'crm', label: 'CRM', icon: IdCard, tour: 'nav.crm',
    pages: [
      {
        label: 'Contacts', path: '/contacts', icon: Contact, tour: 'nav.contacts',
        children: [
          { label: 'Smart Lists', path: '/contacts?tab=contacts' },
          { label: 'Bulk Actions', path: '/contacts?tab=bulk-actions' },
          { label: 'Tags', path: '/contacts?tab=tags' },
          { label: 'Engagement Score', path: '/contacts?tab=score' },
        ],
      },
      {
        label: 'Conversations', path: '/conversations', icon: MessageCircle, tour: 'nav.conversations',
        children: [
          { label: 'Inbox', path: '/conversations' },
          { label: 'Manual Actions', path: '/conversations?tab=manual' },
          { label: 'Snippets', path: '/marketing/email?tab=snippets', alias: true },
          { label: 'Trigger Links', path: '/marketing/email?tab=trigger-links', alias: true },
          { label: 'Conversation Settings', path: '/conversations?tab=settings' },
        ],
      },
      {
        label: 'Opportunities', path: '/opportunities', icon: Target, tour: 'nav.opportunities',
        children: [
          { label: 'Opportunity List', path: '/opportunities?tab=opportunities' },
          { label: 'Forecast', path: '/opportunities?tab=forecast' },
          { label: 'Pipeline', path: '/opportunities?tab=pipelines' },
          { label: 'Bulk Actions', path: '/opportunities?tab=bulk' },
          { label: 'Opportunity Settings', path: '/opportunities?tab=settings' },
        ],
      },
      { label: 'Companies', path: '/contacts?tab=companies', icon: Building2 },
      ...(isFresh() ? [{ label: 'Tasks', path: '/productivity', icon: ListChecks, tour: 'productivity.nav' }] : []),
      // What only his trade has (lane 7). Its name comes from the trade; it stands in the menu by the pins on top.
      { label: 'Your business', path: '/special', icon: Star, soon: true },
      {
        label: 'Calendars', path: '/calendars', icon: Calendar, tour: 'nav.calendars',
        children: [
          { label: 'Calendar View', path: '/calendars?tab=calendar' },
          { label: 'Meeting Calendars', path: '/calendars?tab=settings' },
          { label: 'Appointment List', path: '/calendars?tab=appointments' },
        ],
      },
      { label: 'Custom Fields', path: '/settings/fields', icon: FormInput },
      { label: 'Custom Values', path: '/settings/values', icon: Braces },
      ...(isFresh() ? [{ label: 'Help desk', path: '/tickets', icon: Headset, tour: 'nav.tickets' }] : []),
      { label: 'Object Settings', path: '/settings/objects', icon: Boxes },
      { label: 'Onboardings', path: '/onboardings', icon: Briefcase, tour: 'nav.onboardings', soon: true },
    ],
  },
  {
    id: 'automations', label: 'Automations', icon: Workflow, tour: 'nav.automations',
    pages: [
      { label: 'Workflows', path: '/automations?tab=workflows', icon: GitBranch },
      { label: 'Overview', path: '/automations?tab=overview', icon: LineChart },
      { label: 'Global Workflow Settings', path: '/automations?tab=global', icon: Settings },
    ],
  },
  {
    id: 'marketing', label: 'Marketing', icon: Megaphone, tour: 'nav.marketing',
    pages: [
      { label: 'Social Planner', path: '/marketing/email?tab=social', icon: Share2 },
      { label: 'Emails', path: '/marketing/email?tab=emails', icon: Mail },
      {
        label: 'Reputation', path: '/reputation', icon: Star, tour: 'nav.reputation',
        children: [
          { label: 'Reputation Overview', path: '/reputation?tab=overview' },
          { label: 'Requests', path: '/reputation?tab=requests' },
          { label: 'Business Reviews', path: '/reputation?tab=reviews' },
          { label: 'Video Testimonials', path: '/reputation?tab=testimonials' },
          { label: 'Widgets', path: '/reputation?tab=widgets' },
          { label: 'Listings', path: '/reputation?tab=listings' },
          { label: 'GBP Optimization', path: '/reputation?tab=gbp' },
          { label: 'Reputation Settings', path: '/reputation?tab=settings' },
        ],
      },
      { label: 'Ad Manager', path: '/marketing/email?tab=ads', icon: CircleDollarSign },
      {
        label: 'Affiliate Manager', path: '/marketing/affiliates', icon: Handshake,
        children: [
          { label: 'Affiliate Dashboard', path: '/marketing/affiliates?tab=dashboard' },
          { label: 'Campaign', path: '/marketing/affiliates?tab=campaigns' },
          { label: 'Affiliate', path: '/marketing/affiliates?tab=affiliates' },
          { label: 'Payout', path: '/marketing/affiliates?tab=payouts' },
          { label: 'Media', path: '/marketing/affiliates?tab=media' },
          { label: 'Affiliate Settings', path: '/marketing/affiliates?tab=settings' },
        ],
      },
      { label: 'Brand Boards', path: '/marketing/email?tab=brands', icon: Palette },
      { label: 'Snippets', path: '/marketing/email?tab=snippets', icon: FileText },
      { label: 'Trigger Links', path: '/marketing/email?tab=trigger-links', icon: Link2 },
      { label: 'Prospecting', path: '/marketing/prospecting', icon: UserSearch },
      { label: 'Countdown Timer', path: '/marketing/email?tab=timers', icon: Timer },
    ],
  },
  {
    id: 'sites', label: 'Sites', icon: LayoutPanelTop, tour: 'nav.sites',
    pages: [
      { label: 'AI Studio', path: '/ai-studio', icon: Wand2, alias: true },
      { label: 'Funnels', path: '/sites?tab=funnels', icon: AppWindow },
      { label: 'Websites', path: '/sites?tab=websites', icon: Monitor },
      {
        label: 'Forms', path: '/sites?tab=forms', icon: ClipboardList,
        children: [
          { label: 'Forms', path: '/sites?tab=forms' },
          { label: 'Surveys', path: '/sites?tab=surveys' },
          { label: 'Quizzes', path: '/sites?tab=quizzes' },
        ],
      },
      { label: 'Stores', path: '/sites?tab=stores', icon: Store },
      { label: 'Blogs', path: '/sites?tab=blogs', icon: Newspaper },
      { label: 'WordPress', path: '/sites?tab=wordpress', icon: PanelTop },
      { label: 'Webinars', path: '/sites?tab=webinars', icon: Presentation },
      { label: 'Site Analytics', path: '/sites?tab=analytics', icon: BarChart3 },
      { label: 'External Tracking', path: '/sites?tab=external-tracking', icon: Radar },
      { label: 'Chat Widget', path: '/sites?tab=chat-widget', icon: MessageSquare },
      { label: 'QR Codes', path: '/sites?tab=qr-codes', icon: QrCode },
      { label: 'Media Storage', path: '/media', icon: FolderOpen, tour: 'nav.media' },
      {
        label: 'Domains', path: '/urls', icon: Globe, tour: 'nav.urls',
        children: [
          { label: 'Domains', path: '/urls?tab=domains' },
          { label: 'URL Redirect', path: '/urls?tab=redirects' },
        ],
      },
    ],
  },
  {
    id: 'reporting', label: 'Reporting', icon: LineChart, tour: 'nav.reporting',
    pages: [
      { label: 'Custom reports', path: '/reporting?tab=custom', icon: PieChart },
      {
        label: 'Reports', path: '/reporting?tab=google', icon: FileBarChart,
        children: [
          { label: 'Google Ads', path: '/reporting?tab=google' },
          { label: 'Meta Ads', path: '/reporting?tab=meta' },
          { label: 'Attribution', path: '/reporting?tab=attribution' },
          { label: 'Call', path: '/reporting?tab=calls' },
          { label: 'Agent', path: '/reporting?tab=agents' },
          { label: 'Appointment', path: '/reporting?tab=appointments' },
          { label: 'Local Marketing Audit', path: '/reporting?tab=local' },
        ],
      },
    ],
  },
  {
    id: 'commerce', label: 'Commerce', icon: ShoppingCart, tour: 'nav.payments',
    pages: [
      {
        label: 'Invoices & Estimates', path: '/payments?tab=invoices', icon: Receipt,
        children: [
          { label: 'All Invoices', path: '/payments?tab=invoices' },
          { label: 'Recurring Invoices', path: '/payments?tab=recurring' },
          { label: 'Estimates', path: '/payments?tab=estimates' },
          { label: 'Accounting Sync', path: '/payments?tab=books' },
        ],
      },
      { label: 'Documents & Contracts', path: '/documents', icon: FileSignature, children: [{ label: 'All Documents & Contracts', path: '/documents' }] },
      { label: 'Orders', path: '/payments?tab=orders', icon: ShoppingBag, children: [{ label: 'Order List', path: '/payments?tab=orders' }, { label: 'Abandoned Checkouts', path: '/payments?tab=abandoned' }] },
      { label: 'Coupons', path: '/payments?tab=coupons', icon: TicketPercent },
      { label: 'Subscriptions', path: '/payments?tab=subscriptions', icon: Repeat },
      { label: 'Payment Links', path: '/payments?tab=links', icon: Link2 },
      { label: 'Transactions', path: '/payments?tab=transactions', icon: ReceiptText },
      { label: 'Products', path: '/payments?tab=products', icon: Package },
      { label: 'Gift Cards', path: '/payments?tab=gift-cards', icon: Gift },
      { label: 'Commerce Settings', path: '/payments?tab=settings', icon: Settings },
      { label: 'Payment Integrations', path: '/payments?tab=integrations', icon: CreditCard },
    ],
  },
  {
    id: 'apps', label: 'Client Apps', icon: MonitorSmartphone, tour: 'nav.clientApps',
    pages: [
      { label: 'Client App Builder', path: '/memberships?tab=builder', icon: Sparkles, tag: 'Beta' },
      {
        label: 'Client Portal', path: '/memberships', icon: MonitorSmartphone, tour: 'nav.memberships',
        children: [
          { label: 'Dashboard', path: '/memberships?tab=portal' },
          { label: 'Branded Mobile App', path: '/mobile-app', tour: 'nav.mobileApp' },
          { label: 'Client Portal Settings', path: '/memberships?tab=portal&part=settings' },
        ],
      },
      { label: 'Courses', path: '/memberships?tab=courses', icon: GraduationCap, children: [{ label: 'Course Dashboard', path: '/memberships?tab=courses&part=board' }, { label: 'Course Products', path: '/memberships?tab=courses' }, { label: 'Offers', path: '/memberships?tab=courses&part=offers' }, { label: 'Course Analytics', path: '/memberships?tab=courses&part=far' }, { label: 'Course Settings', path: '/memberships?tab=courses&part=settings' }] },
      { label: 'Communities', path: '/memberships?tab=communities', icon: Users, children: [{ label: 'Groups', path: '/memberships?tab=communities' }, { label: 'Community Settings', path: '/memberships?tab=portal&part=domain' }] },
      { label: 'Events', path: '/memberships?tab=events', icon: Calendar, tag: 'New' },
      { label: 'Meeting Room', path: '/memberships?tab=room', icon: Video, children: [{ label: 'My room', path: '/memberships?tab=room' }, { label: 'Team rooms', path: '/memberships?tab=rooms' }, { label: 'Settings', path: '/memberships?tab=room-settings' }] },
      { label: 'Credentials', path: '/memberships?tab=credentials', icon: FileCheck2, children: [{ label: 'Dashboard', path: '/memberships?tab=credentials' }, { label: 'Analytics', path: '/memberships?tab=credentials&part=numbers' }, { label: 'Email Settings', path: '/memberships?tab=credentials&part=mail' }] },
    ],
  },
  // Kleegr's own, below a line of their own, as in Kleegr's account.
  // Productivity (Chaim, Dec 26, 9:23 PM): Kleegr Mail, WhatsApp and WhatsApp Status belong in there, on its top navigation, and don't stand alone at the bottom left any more.
  {
    id: 'productivity', label: 'Productivity', icon: SquareCheckBig, tour: 'nav.productivity', own: true, bar: true,
    pages: [
      { label: isFresh() ? 'Tasks' : 'Tasks / Projects', path: isFresh() ? inBar('/productivity') : '/productivity', icon: ListChecks, alias: isFresh() },
      { label: isFresh() ? 'Help desk' : 'Tickets', path: isFresh() ? inBar('/tickets') : '/tickets', icon: isFresh() ? Headset : Ticket, alias: isFresh() },
      { label: 'Kleegr Mail', path: '/mail', icon: Mail, tour: 'nav.mail' },
      { label: 'WhatsApp', path: '/whatsapp', icon: MessageCircle, tour: 'nav.whatsapp' },
      { label: 'WhatsApp Status', path: '/whatsapp-status', icon: CircleDashed, tour: 'nav.whatsappStatus' },
    ],
  },
];

export const SETTINGS_NAV: NavGroup = {
  id: 'settings', label: 'Settings', icon: Settings, tour: 'nav.settings',
  pages: [
    { label: 'Business Profile', path: '/settings/business', icon: BriefcaseBusiness },
    { label: 'My Profile', path: '/settings/profile', icon: CircleUserRound },
    { label: 'Billing', path: '/settings/billing', icon: CreditCard },
    { label: 'Users', path: '/settings/staff', icon: Users },
    {
      label: 'Communications', path: '/settings/phones', icon: RadioTower,
      children: [
        { label: 'Phone System', path: '/settings/phones' },
        { label: 'Calls', path: '/phone', soon: true },
        { label: 'Email', path: '/settings/email' },
        { label: 'WhatsApp', path: '/settings/whatsapp' },
      ],
    },
    { label: 'Integrations', path: '/settings/integrations', icon: Puzzle, tour: 'nav.integrations' },
    { label: 'Private Integrations', path: '/settings/private', icon: KeyRound },
    { label: 'Marketplace Apps', path: '/settings/apps', icon: LayoutGrid },
    { label: 'Conversation Providers', path: '/settings/providers', icon: MessagesSquare },
    { label: 'Preference Management Hub', path: '/settings/preferences', icon: Bell },
    { label: 'Import', path: '/contacts?tab=imports', icon: Upload },
    { label: 'Labs', path: '/settings/labs', icon: FlaskConical },
    { label: 'Audit Logs', path: '/settings/log', icon: FileClock },
    { label: 'Guides', path: '/guides', icon: BookOpen, tour: 'nav.guides', soon: true },
  ],
};

export const LAUNCHPAD: NavPage = { label: 'Launchpad', path: '/launchpad', icon: Rocket, tour: 'nav.launchpad' };

/** What the menu shows: without pages that aren't built, and without a group that has none. */
export const visiblePages = (group: NavGroup): NavPage[] => group.pages.filter((page) => !page.soon || (page.path === '/special' && !REAL && !!trade.open?.())).map((page) => (page.children?.some((c) => c.soon) ? { ...page, children: page.children.filter((c) => !c.soon) } : page));
export const visibleGroups = (): NavGroup[] => NAV.filter((group) => group.path || visiblePages(group).length > 0);

export const splitPath = (path: string): { base: string; tab: string | null } => {
  const [base, query = ''] = path.split('?');
  return { base, tab: new URLSearchParams(query).get('tab') };
};

export interface Place { group: NavGroup; page?: NavPage; child?: NavPage }

/** Where in the menu is this address? Goes by the open part (`tab`) when the page has parts. */
/** `part`: which part of that page the address names (`&part=settings`), so the path on top says "Client Portal Settings" and not "Dashboard". */
export function findPlace(address: string, tab: string | null, menu: NavGroup[] = [...NAV, SETTINGS_NAV], part: string | null = null, /** opened from Productivity */ app = false): Place | null {
  const pathname = address === '/settings' ? '/settings/business' : address;
  let best: Place | null = null;
  let bestScore = 0;
  const look = (place: Place, path: string, bonus: number) => {
    const at = splitPath(path);
    const same = at.base === pathname || (at.base !== '/' && pathname.startsWith(`${at.base}/`));
    if (!same) return;
    if (at.tab && tab && at.tab !== tab) return;
    const its = new URLSearchParams(path.split('?')[1] ?? '').get('part');
    const score = at.base.length * 10 + (at.tab && at.tab === tab ? 5 : at.tab ? 0 : 2) + bonus + (its ? (its === part ? 2 : -4) : 0);
    if (score > bestScore) { best = place; bestScore = score; }
  };
  menu.forEach((group) => {
    if (group.path) look({ group }, group.path, 1);
    group.pages.forEach((page) => {
      if (!page.alias || (app && group.bar)) look({ group, page }, page.path, app && group.bar ? 50 : 1);
      page.children?.forEach((child) => { if (!child.alias) look({ group, page, child }, child.path, 2); });
    });
  });
  return best;
}

export const pageOf = (path: string): NavPage | undefined => NAV.flatMap((g) => g.pages).find((p) => p.path === path);
