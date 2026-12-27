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
/** Every day of it, "Tuesday, Thursday". */
export const listed = (v = '') => v.split(/\s*(?:,|\bor\b|\band\b)\s*/).filter(Boolean);
const either = (v: string) => { const l = listed(v); return l.length > 1 ? `${l.slice(0, -1).join(', ')} or ${l[l.length - 1]}` : l[0] ?? '...'; };
export const YEAR = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** "17:00" the way one says it: "5 PM". */
export const hourly = (t: string) => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}${m ? `:${String(m).padStart(2, '0')}` : ''} ${h % 24 < 12 ? 'AM' : 'PM'}`; };
export const NTH = ['', 'first', 'second', 'third', 'fourth', 'last'];
/** Which one of the month this day is: the first Tuesday is 1. */
export const nthOf = (d: Date, nth: number): boolean => (nth === 5 ? new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7).getMonth() !== d.getMonth() : Math.ceil(d.getDate() / 7) === nth);
/** From when until when, in minutes of the day. ">17:00" goes until midnight. */
export const span = (v = ''): [number, number] => { const at = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + (m || 0); }, two = v.match(/^(\d+:\d+)-(\d+:\d+)$/); return two ? [at(two[1]), at(two[2])] : v[0] === '<' ? [0, at(v.slice(1))] : [at(v.replace(/^>/, '') || '0:0'), 1440]; };
export const WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
/** The new ones in a few words; the everyday ones stand in spoken.ts, testLabel. */
export function condWords(t: Cond): string | undefined {
  const v = t.value ?? '', q = v ? `"${v}"` : '...', n = !!t.not;
  switch (t.of) {
    case 'field': { const f = fieldName(t.field) || 'A field', op = t.op ?? 'is', says = op === 'empty' ? 'is empty' : op === 'filled' ? 'is not empty' : `${OPS.find(([x]) => x === op)![1].toLowerCase()} ${q}`; return n ? (op === 'is' ? `${f} is not ${q}` : `Not: ${f} ${says}`) : `${f} ${says}`; }
    case 'stage': return `The opportunity ${n ? "isn't" : 'is'} in ${v || '...'}`; case 'deal': return `The opportunity ${n ? "isn't" : 'is'} ${(DEAL.find(([x]) => x === v)?.[1] ?? '...').toLowerCase()}`; case 'owner': return `${n ? 'Not assigned' : 'Assigned'} to ${v || '...'}`;
    case 'appointment': return `The appointment ${n ? "isn't" : 'is'} ${(COMES.find(([x]) => x === v)?.[1] ?? '...').toLowerCase()}`; case 'calendar': return `${n ? 'Not on' : 'On'} the calendar ${q}`; case 'day': return `${n ? "It isn't" : "It's"} ${t.nth ? `the ${NTH[t.nth]} ${either(v)} of the month` : either(v)}`; case 'month': return `${n ? "It isn't" : "It's"} ${either(v)}`; case 'pressed': return `${n ? "Didn't press" : 'Pressed'} ${v || '...'}`; case 'time': { const two = v.match(/^(\d+:\d+)-(\d+:\d+)$/), w = two ? `between ${hourly(two[1])} and ${hourly(two[2])}` : v ? `${v[0] === '<' ? 'before' : 'after'} ${hourly(v.slice(1))}` : '...'; return `${n ? "It isn't" : "It's"} ${w}`; } case 'link': return `${n ? "Didn't click" : 'Clicked'} ${v ? q : 'a link'}`; case 'opened': return n ? "Didn't open the email" : 'Opened the email'; case 'start': return `${n ? "Didn't start" : 'Started'} with ${q}`;
    case 'tag': return `${n ? "Isn't" : 'Is'} tagged ${q}`; default: return undefined;
  }
}
