/** What a condition can look at on a customer's card, and how it's said. For If / else, the filters of a start and the waits. */
import type { Cond, Contact, DemoData } from '@/types';

export const CARD: [key: string, label: string][] = [['firstName', 'First name'], ['lastName', 'Last name'], ['email', 'Email'], ['phone', 'Phone'], ['street', 'Address'], ['town', 'City'], ['zip', 'Postal code'], ['source', 'Contact source'], ['company', 'Company name'], ['tags', 'Tags'], ['dnd', 'DND']];
export const OPS: [NonNullable<Cond['op']>, string][] = [['is', 'Is'], ['not', 'Is not'], ['has', 'Contains'], ['hasnt', 'Does not contain'], ['empty', 'Is empty'], ['filled', 'Is not empty'], ['more', 'Is more than'], ['less', 'Is less than']];
const QUIET = new Set(['type', 'leadScore']);
/** His own fields, the ones that stand on any card. */
export const ownFields = (l: Contact[]): string[] => [...new Set(l.flatMap((c) => Object.keys(c.customFields)))].filter((k) => !QUIET.has(k)).slice(0, 14);
export const fieldName = (k = '') => CARD.find(([x]) => x === k)?.[1] ?? k;
/** What stands in it, as words. */
export function inField(s: Pick<DemoData, 'companies'>, c: Contact, k = ''): string {
  if (k === 'tags') return c.tags.join(', '); if (k === 'dnd') return c.dnd ? 'Yes' : 'No'; if (k === 'company') return s.companies.find((x) => x.id === c.companyId)?.name ?? '';
  const v = CARD.some(([x]) => x === k) ? (c as unknown as Record<string, unknown>)[k] : c.customFields[k] ?? Object.entries(c.customFields).find(([x]) => x.toLowerCase() === k.toLowerCase())?.[1]; return v === undefined || v === null ? '' : v === true ? 'Yes' : v === false ? 'No' : String(v);
}
export const DEAL: [string, string][] = [['open', 'Open'], ['won', 'Won'], ['lost', 'Lost'], ['abandoned', 'Abandoned']];
export const COMES: [string, string][] = [['confirmed', 'Confirmed'], ['showed', 'Showed'], ['no_show', 'No-show'], ['cancelled', 'Cancelled']];
export const WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
/** The new ones in a few words; the everyday ones stand in spoken.ts, testLabel. */
export function condWords(t: Cond): string | undefined {
  const v = t.value ?? '', q = v ? `"${v}"` : '...', n = !!t.not;
  switch (t.of) {
    case 'field': { const f = fieldName(t.field) || 'A field', op = t.op ?? 'is', says = op === 'empty' ? 'is empty' : op === 'filled' ? 'is not empty' : `${OPS.find(([x]) => x === op)![1].toLowerCase()} ${q}`; return n ? `Not: ${f} ${says}` : `${f} ${says}`; }
    case 'stage': return `The opportunity ${n ? "isn't" : 'is'} in ${v || '...'}`; case 'deal': return `The opportunity ${n ? "isn't" : 'is'} ${(DEAL.find(([x]) => x === v)?.[1] ?? '...').toLowerCase()}`; case 'owner': return `${n ? 'Not assigned' : 'Assigned'} to ${v || '...'}`;
    case 'appointment': return `The appointment ${n ? "isn't" : 'is'} ${(COMES.find(([x]) => x === v)?.[1] ?? '...').toLowerCase()}`; case 'calendar': return `${n ? 'Not on' : 'On'} the calendar ${q}`; case 'day': return `${n ? "Isn't" : "It's"} ${v || '...'}`; case 'link': return `${n ? "Didn't click" : 'Clicked'} ${v ? q : 'a link'}`; case 'opened': return n ? "Didn't open the email" : 'Opened the email'; case 'start': return `${n ? "Didn't start" : 'Started'} with ${q}`;
    case 'tag': return `${n ? "Isn't" : 'Is'} tagged ${q}`; default: return undefined;
  }
}
