/** The rest of what a condition can look at (the everyday ones stand in automations.ts, `test`), and what it found, for the log. */
import { inField, fieldName, listed, nthOf, span, WEEK, YEAR } from '@/data/conds';
import type { Cond, Contact, Run } from '@/types';
import { usd } from './base';
import type { StoreState } from './useStore';

const low = (x?: string) => (x ?? '').trim().toLowerCase(), number = (x: string) => { const n = Number(x.replace(/[^\d.-]/g, '')); return Number.isNaN(n) ? undefined : n; };
const dealOf = (s: StoreState, r: Run, c: Contact) => (r.ref?.kind === 'opportunity' ? s.opportunities.find((o) => o.id === r.ref!.id) : undefined) ?? s.opportunities.find((o) => o.contactId === c.id && o.status === 'open') ?? s.opportunities.find((o) => o.contactId === c.id);
const comes = (s: StoreState, r: Run, c: Contact) => s.appointments.find((a) => a.id === (r.vars?.booked ?? (r.ref?.kind === 'appointment' ? r.ref.id : undefined))) ?? s.appointments.filter((a) => a.contactId === c.id && !a.blocked).sort((a, b) => +new Date(b.createdAt ?? b.startTime) - +new Date(a.createdAt ?? a.startTime))[0];
const his = (s: StoreState, c: Contact) => { const v = new Set(s.conversations.filter((x) => x.contactId === c.id).map((x) => x.id)); return s.messages.filter((m) => v.has(m.conversationId) && !m.draft && !m.event); };
const clicked = (s: StoreState, c: Contact, r: Run, v: string) => s.links.find((l) => (!v || low(l.name) === low(v)) && l.clicks.some((k) => k.contactId === c.id && +new Date(k.at) >= +new Date(r.startedAt) - 5));
const opened = (s: StoreState, c: Contact, r: Run) => his(s, c).some((m) => m.channel === 'email' && m.direction === 'outbound' && m.status === 'read' && +new Date(m.createdAt) >= +new Date(r.startedAt) - 5);

export const fieldFits = (has: string, op: Cond['op'], value = ''): boolean => {
  const a = low(has), b = low(value), x = number(has), y = number(value), any = b.split(/\s*,\s*/).filter(Boolean);
  switch (op ?? 'is') { case 'empty': return !a; case 'filled': return !!a; case 'not': return a !== b; case 'has': return !!b && any.some((v) => a.includes(v)); case 'hasnt': return !any.some((v) => a.includes(v)); case 'more': return x !== undefined && y !== undefined && !!a && x > y; case 'less': return x !== undefined && y !== undefined && !!a && x < y; default: return a === b; }
};
/** What a condition looks at, in one word. */
export const keyOf = (t: Cond) => `${t.of}:${low(t.field)}${t.op ?? ''}${low(t.value)}`;
/** Yes or no for the ones that stand here, undefined for the others. Without `not`, that's turned round by whoever asks. */
export function more(s: StoreState, t: Cond, r: Run, c: Contact): boolean | undefined {
  const v = t.value ?? '', sure = r.vars?.sure?.split('|'); if (sure?.includes(`+${keyOf(t)}`)) return true; if (sure?.includes(`-${keyOf(t)}`)) return false; // in a try: as if it were so
  switch (t.of) {
    case 'field': return fieldFits(inField(s, c, t.field), t.op, v);
    case 'stage': { const o = dealOf(s, r, c); return !!o && s.pipelines.some((p) => p.stages.some((x) => x.id === o.stageId && low(x.name) === low(v))); }
    case 'deal': return dealOf(s, r, c)?.status === (v || 'open');
    case 'owner': return low(s.users.find((u) => u.id === c.ownerId)?.name) === low(v);
    case 'appointment': return comes(s, r, c)?.status === (v || 'confirmed');
    case 'calendar': { const a = comes(s, r, c); return !!a && low(s.calendars.find((x) => x.id === a.calendarId)?.name) === low(v); }
    case 'day': return listed(v).some((x) => new Date().getDay() === WEEK.findIndex((d) => low(d) === low(x))) && (!t.nth || nthOf(new Date(), t.nth));
    case 'month': return listed(v).some((x) => YEAR.findIndex((m) => low(m) === low(x)) === new Date().getMonth());
    case 'time': { const [a, b] = span(v), m = new Date().getHours() * 60 + new Date().getMinutes(); return a <= b ? m >= a && m < b : m >= a || m < b; }
    case 'pressed': return low(r.vars?.pressed) === low(v);
    case 'again': return s.invoices.some((x) => x.contactId === c.id && x.order && +new Date(x.issuedAt) > +new Date(r.startedAt) + 1000);
    case 'link': return !!clicked(s, c, r, v);
    case 'opened': return opened(s, c, r);
    case 'start': return low(r.from) === low(v);
    default: return undefined;
  }
}
/** What stood there when it looked: "Tags: VIP, Family". */
export function found(s: StoreState, t: Cond, r: Run, c: Contact): string | undefined {
  const said = () => { const m = his(s, c).filter((x) => x.direction === 'inbound' && x.channel !== 'call').pop(); return r.vars?.said && !(m && +new Date(m.createdAt) > +new Date(r.startedAt)) ? r.vars.said : m?.body; };
  switch (t.of) {
    case 'tag': return c.tags.length ? `Tags: ${c.tags.slice(0, 5).join(', ')}` : 'No tags'; case 'field': return `${fieldName(t.field)}: ${inField(s, c, t.field) || 'empty'}`; case 'source': return `Contact source: ${c.source || 'empty'}`; case 'town': return `City: ${c.town || 'empty'}`;
    case 'says': case 'ai': { const w = said(); return w ? `Wrote "${w.slice(0, 70)}${w.length > 70 ? '...' : ''}"` : 'Wrote nothing'; } case 'answered': { const w = his(s, c).filter((m) => m.direction === 'inbound' && m.channel !== 'call' && +new Date(m.createdAt) > +new Date(r.startedAt)).pop(); return w ? `Wrote "${w.body.slice(0, 70)}"` : 'Nothing came back'; }
    case 'amount': { const o = dealOf(s, r, c), n = r.ref?.kind === 'invoice' ? s.invoices.find((x) => x.id === r.ref!.id)?.total : r.ref?.kind === 'estimate' ? s.estimates.find((x) => x.id === r.ref!.id)?.total : o?.monetaryValue; return n === undefined ? 'No amount' : usd(n); }
    case 'stage': case 'deal': { const o = dealOf(s, r, c), p = o && s.pipelines.flatMap((x) => x.stages).find((x) => x.id === o.stageId); return o ? `${o.name}: ${t.of === 'stage' ? p?.name ?? 'no stage' : o.status}` : 'No opportunity'; } case 'owner': return `Assigned to ${s.users.find((u) => u.id === c.ownerId)?.name ?? 'nobody'}`;
    case 'appointment': case 'booked': case 'calendar': { const a = comes(s, r, c); return a ? `${a.title}: ${a.status.replace('_', '-')}` : 'Nothing on the calendar'; } case 'day': return `It's ${new Date().toLocaleDateString('en-US', { weekday: 'long' })}`; case 'month': return `It's ${YEAR[new Date().getMonth()]}`; case 'time': return `It's ${new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`; case 'pressed': return r.vars?.pressed ? `Pressed ${r.vars.pressed}` : 'Pressed nothing'; case 'start': return r.from ? `Started with "${r.from}"` : undefined;
    default: return undefined;
  }
}
