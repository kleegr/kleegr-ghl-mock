/** Every order ends on the page of his Kleegr where one sees it, at the line that changed (Chaim, Dec 25, 1:42 PM). A command that says neither gets both from what really changed. */
import type { changes } from './back';

/** What tells the most comes first: a card that moved, before the customer whose last contact is now. */
const PAGE: [list: string, page: string][] = [['opportunities', '/opportunities'], ['appointments', '/calendars'], ['invoices', '/payments?tab=invoices'], ['estimates', '/payments?tab=estimates'], ['papers', '/payments?tab=documents'], ['products', '/payments?tab=products'], ['coupons', '/payments?tab=coupons'], ['giftCards', '/payments?tab=gift-cards'], ['visits', '/field-services/schedule'], ['tasks', '/productivity?tab=tasks'], ['projects', '/productivity?tab=projects'], ['tickets', '/tickets'],
  ['reviews', '/reputation?tab=reviews'], ['campaigns', '/marketing/email?tab=emails'], ['posts', '/marketing/email?tab=social'], ['ads', '/marketing/email?tab=ads'], ['forms', '/sites?tab=forms'], ['surveys', '/sites?tab=surveys'], ['pages', '/sites?tab=websites'], ['courses', '/memberships?tab=courses'], ['offers', '/memberships?tab=courses'], ['files', '/media'], ['chatAgents', '/ai?tab=agents'], ['knowledge', '/ai?tab=knowledge'], ['workflows', '/automations'], ['users', '/settings/staff'], ['rights', '/settings/staff'], ['customValues', '/settings/values'], ['calendars', '/calendars?tab=settings'], ['pipelines', '/opportunities'], ['companies', '/contacts?tab=companies'], ['conversations', '/conversations'], ['messages', '/conversations'], ['calls', '/conversations?tab=calls'], ['contacts', '/contacts']];
type List = ReturnType<typeof changes>;
/** The page, and the line on it. */
export function whereIs(list: List): { page?: string; id?: string } {
  for (const [key, page] of PAGE) { const x = list.find((c) => c.key === key); if (!x || !('added' in x)) continue; const id = x.added[0] ?? x.was[0]?.id; if (id || x.gone.length) return { page, id: key === 'rights' || key !== 'messages' ? id : undefined }; } return {};
}
