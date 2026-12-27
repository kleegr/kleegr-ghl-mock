import { CalendarCheck, ClipboardList, CreditCard, LayoutGrid, Link2, Bell, Sparkles, Wrench, type LucideIcon } from 'lucide-react';

export interface Place { id: string; label: string; icon?: LucideIcon; /** What stands there, for the search. */ words: string; inside?: Place[] }
/** The list at the left, as it stands in Field Services Settings. `inside` unfolds. */
export const GROUPS: { name: string; items: Place[] }[] = [
  { name: 'Online booking', items: [
    { id: 'rules', label: 'Booking rules', icon: CalendarCheck, words: 'date time window slots instant request available availability notice ahead soonest how far book range based date-based from until season' },
    { id: 'payments', label: 'Payments', icon: CreditCard, words: 'pay deposit card on file online in person price' },
    { id: 'form', label: 'Request form', icon: ClipboardList, words: 'questions address fields required name ask' },
  ] },
  { name: 'Operations', items: [
    { id: 'work', label: 'Jobs, visits and requests', icon: Wrench, words: '', inside: [
      { id: 'general', label: 'General', words: 'arrival window exact time invoice done required items' }, { id: 'statuses', label: 'Visit statuses', words: 'labels words not started on my way checked in completed no show cancelled invalid pending active' }, { id: 'checklists', label: 'Checklists', words: 'items templates to do required' },
    ] },
    { id: 'notifications', label: 'Notifications', icon: Bell, words: '', inside: [{ id: 'messages', label: 'To customers', words: 'texts messages sms email whatsapp reminder en route on the way scheduled rescheduled' }, { id: 'office', label: 'To your office', words: 'bell staff alerts new request' }] },
    { id: 'preferences', label: 'Preferences and features', icon: LayoutGrid, words: 'working hours drive time tracking clock timesheets' },
    { id: 'receptionist', label: 'AI receptionist', icon: Sparkles, words: 'agent chat answers bot voice' },
  ] },
  { name: 'Connections', items: [{ id: 'google', label: 'Google organic booking', icon: Link2, words: 'listing maps button reserve' }] },
];
export const ALL: Place[] = GROUPS.flatMap((g) => g.items.flatMap((x) => x.inside ?? [x]));
export const TABS = [...ALL.map((x) => ({ id: x.id, label: x.label })), { id: 'page', label: 'Booking page' }];
/** Parts whose changes wait for "Save changes". The others count at once. */
export const WAITS = ['rules', 'payments', 'form', 'general', 'statuses', 'preferences', 'google', 'page'];
