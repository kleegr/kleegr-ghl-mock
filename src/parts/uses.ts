/**
 * "Only what he uses": each trade opens with a short menu. Whatever isn't in it is nowhere
 * near lost: it stands under All products, the assistant knows it, and it comes into the menu
 * the moment he opens it or asks for it.
 */
import { NAV, visiblePages } from '@/components/shell/nav';
import type { PartChange } from '@/store/parts';

const BASE = ['/contacts', '/conversations', '/opportunities', '/calendars', '/automations?tab=workflows', '/reputation', '/payments?tab=invoices', '/documents', 'tasks', '/whatsapp', '/whatsapp-status'];
const OUTSIDE = ['/field-services', '/field-services/schedule', '/field-services/estimates', '/field-services/jobs', '/field-services/timesheets'];
const GOES_OUT = /clean|plumb|electric|hvac|heat|cool|air cond|contract|construct|build|remodel|paint|landscap|lawn|garden|tree|roof|floor|lock|garage|pest|extermin|repair|install|handy|mov(er|ing)|snow|pool|window|carpet|fenc|gutter|mason|til(e|ing)|kitchen|solar|alarm|camera|security|deliver|septic|chimney|restor|appliance|inspect/i;
/** Trades with a list of their own (demo-system/MENU.md) that the assistant may have to build before their file is there. The file's own `uses` counts first. */
const KNOWN: [RegExp, string[]][] = [
  [/mortgage|home loan|loan officer|refinanc/i, ['/opportunities', 'tasks', '/conversations', '/contacts', '/calendars', '/documents']],
  [/\blaw\b|lawyer|attorney|legal|paralegal/i, ['/calendars', 'tasks', '/conversations', '/contacts', '/documents', '/payments?tab=invoices']],
  [/\b(auto|car|tire|truck)s?\b.{0,12}\b(repair|shop|body|mechanic|service|detail)|mechanic\b|body ?shop|transmission/i, ['/calendars', '/conversations', '/contacts', '/payments?tab=estimates', '/payments?tab=invoices', '/reputation']],
  [/\bwigs?\b|sheitel|salon|\bhair|barber|\bnails?\b|makeup|\bspa\b/i, ['/calendars', '/conversations', '/contacts', '/payments?tab=invoices', 'whatsapp']],
  [/online|e-?commerce|web ?(shop|store)|amazon seller/i, ['/conversations', 'tickets', '/contacts', '/sites?tab=stores', '/marketing/email?tab=emails', '/marketing/email?tab=social']],
  [/restaurant|cater|take ?out|pizza|\bdeli\b|caf[eé]|coffee shop|sushi|grill/i, ['/calendars', '/conversations', '/contacts', '/payments?tab=invoices', 'whatsapp', '/reputation']],
];
/** For a business nobody made a list for: what nearly everybody opens every day, and the work outside when he sends people to houses. */
export const USUAL = (plan: { trade?: string; staff?: { field?: boolean }[] }): string[] => KNOWN.find(([w]) => w.test(plan.trade ?? ''))?.[1] ?? [...BASE, ...(GOES_OUT.test(plan.trade ?? '') && plan.staff?.some((x) => x.field) ? OUTSIDE : [])];

/** The pieces of the menu that aren't in this list, by their address among the parts. */
export const menuRest = (uses: string[]): string[] => {
  const has = new Set(uses); if (has.has('tasks')) has.add('/productivity'); if (has.has('tickets')) has.add('/tickets'); if (has.has('whatsapp')) has.add('/whatsapp-status'); if (has.has('whatsapp-app')) has.add('/whatsapp'); if (has.has('mail')) has.add('/mail');      // the new pages of both stand under CRM
  return NAV.flatMap((g) => (g.path ? (g.id === 'dashboard' || has.has(g.id) || has.has(g.path) ? [] : [`menu/${g.id}`]) : visiblePages(g).filter((p) => p.path !== '/special' && !has.has(p.path) && !has.has(g.id) && !p.children?.some((c) => has.has(c.path))).map((p) => `menu.${g.id}/${p.path}`)));
};
/** Waits under All products: out because he doesn't use it, not because he said so. */
export const waits = (c: PartChange) => !!c.out && !!c.trade && c.id.startsWith('menu') && !c.id.includes('//lists/');
