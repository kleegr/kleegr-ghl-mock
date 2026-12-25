/** Which customers he means when a thing is done with several of them: "Klein; Weiss", "everybody from Monsey", "whoever paid this month", "all". */
import type { Contact } from '@/types';
import { fullName } from '@/utils';
import { of } from './kinds';
import { cut, plainKind } from './rows';
import { Problem, type Ctx } from './types';
import { byDay, ruled, some, span, type Kind } from './which';
import type { StoreState } from '@/store/useStore';

/** The crowd in his words: first by the words everybody shares (kinds.ts), then by what only stands here: who paid when, who's coming. */
export const crowd = (s: StoreState, w: string): Contact[] => { let l: Contact[] = []; try { l = some(of<Contact>('customers', s), w); } catch { /* two of them: his words are asked again below */ } return l.length ? l : some(customers(s), w); };
export function customers(s: StoreState): Kind<Contact> {
  const l = s.contacts, open = (st: string[]) => new Set(s.invoices.filter((v) => st.includes(v.status)).map((v) => v.contactId)), sum = new Map<string, number>(); for (const v of s.invoices) if (v.status === 'paid') sum.set(v.contactId, (sum.get(v.contactId) ?? 0) + v.total);
  return plainKind<Contact>('customer', 'customers', l, fullName, {
    also: (c) => `${c.town ?? ''} ${c.tags.join(' ')} ${c.source}`, came: (c) => +new Date(c.createdAt), size: (c) => sum.get(c.id) ?? 0, hint: 'Say a name, a town, a tag, or "everybody who paid this month".',
    rule: (w) => ruled<Contact>(l, w, [
      [/\b(owes?( us| me)?( money)?|didn'?t pay|not paid|unpaid|open bills?)\b/, () => { const x = open(['sent', 'overdue']); return (c) => x.has(c.id); }], [/\blate( bills?| with the money| paying)?\b/, () => { const x = open(['overdue']); return (c) => x.has(c.id); }],
      [/\b(paid|bought)( something)?( (today|yesterday|this|last) ?(week|month|year)?)?\b/, (m) => { const t = m[3] ? span(m[3].trim()) : undefined, x = new Set(s.invoices.filter((v) => v.status === 'paid' && (!t || (+new Date(v.paidAt ?? v.issuedAt) >= t[0] && +new Date(v.paidAt ?? v.issuedAt) < t[1]))).map((v) => v.contactId)); return (c) => x.has(c.id); }],
      [/\b(?:(?:who(?:ever)?(?:['\u2019]s| is| are)? )?(?:coming|comes?(?= (?:in |over )?(?:on |to(?:day|morrow|night)|this|next|for))|booked|scheduled|on the (?:calendar|schedule))|(?:who )?(?:has|have|had|with|got) (?:a|an|their|his|her)? ?(?:appointments?|visits?|jobs?|time|session|class|lesson|fitting|table)|(?:i|we)(?:['\u2019]re)? (?:see|seeing|visit|go to|have))(?: in| over| booked| scheduled)?(?: (?:on |for |this |next |last )*(?:today|tomorrow|tonight|yesterday|week|month|(?:sun|mon|tues|wednes|thurs|fri)day))?\b/, (m) => { const t = span(m[0].replace('tonight', 'today')), from = t && t[1] <= Date.now() ? t[0] : Math.max(t?.[0] ?? 0, Date.now()) /* who comes this week is who still comes */, at = (d: string) => +new Date(d) >= from && (!t || +new Date(d) < t[1]), x = new Set([...s.appointments.filter((a) => a.status !== 'cancelled' && at(a.startTime)).map((a) => a.contactId), ...s.visits.filter((v) => v.status !== 'cancelled' && at(v.start)).flatMap((v) => s.jobs.find((j) => j.id === v.jobId)?.contactId ?? [])]); return (c) => x.has(c.id); }], [/\b(quiet|didn'?t (hear|write|answer)|haven'?t (heard|been))( for)? (\d+|two|three|six)? ?(days?|weeks?|months?)?\b/, (m) => { const n = (Number(m[4]) || ({ two: 2, three: 3, six: 6 } as Record<string, number>)[m[4] ?? ''] || 1) * (/week/.test(m[5] ?? '') ? 7 : /day/.test(m[5] ?? '') ? 1 : 30); return (c) => Date.now() - +new Date(c.lastActivityAt) > n * 864e5; }],
      ...[...new Set(l.flatMap((c) => c.town ?? []))].map((t): [RegExp, () => (c: Contact) => boolean] => [new RegExp(`(?<!\\p{L})(from |in |of )?${t.toLowerCase()}(?!\\p{L})`, 'u'), () => (c) => c.town === t]), ...[...new Set(l.map((c) => c.source))].map((t): [RegExp, () => (c: Contact) => boolean] => [new RegExp(`(?<!\\p{L})(from |through |came (from|through) )?${t.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?!\\p{L})`, 'u'), () => (c) => c.source === t]),
      ...[...new Set(l.flatMap((c) => c.tags))].sort((a, b) => b.length - a.length).map((t): [RegExp, () => (c: Contact) => boolean] => [new RegExp(`(?<!\\p{L})${t.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}s?(?!\\p{L})`, 'u'), () => (c) => c.tags.includes(t)]), byDay<Contact>((c) => c.createdAt, '(?:new |came |from |since )?'),
    ], (c) => `${fullName(c)} ${c.town ?? ''} ${c.tags.join(' ')} ${c.source}`, undefined, /^(customers?|clients?|people|everybody|everyone|person|persons|whoever)$/),
  });
}
/** One, several or a whole crowd. One name goes by `find`, which knows spelling and asks who's meant. */
export function whom(c: Ctx, said: string): Contact[] {
  const w = said.trim(); if (!w) throw new Problem('Who?'); const many = /\b(all|every\w*|who|whoever|from|customers|people|with)\b/i.test(w), all = c.store(); if (!many) return uniq(cut(w).flatMap((x) => x.split(/,\s*|\s+and\s+/)).filter(Boolean).map((x) => c.find(x)));
  const hit = crowd(all, w).filter((x) => !x.dnd); if (!hit.length) throw new Problem('Nobody fits that.'); return uniq(hit);
}
const uniq = (l: Contact[]) => [...new Map(l.map((x) => [x.id, x])).values()];
export const people = (l: Contact[], n = 3) => (l.length > n + 1 ? `${l.slice(0, n).map(fullName).join(', ')} and ${l.length - n} more` : l.map(fullName).join(', '));
