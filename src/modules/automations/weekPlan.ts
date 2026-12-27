/** What customers do in a week that's played: somebody calls, somebody doesn't come, somebody answers. Each one goes through the same store action as the real thing, so an automation that's off does nothing. */
import { addDays, at, isOpen, MIN, nextOpen, OPEN, startOfDay } from '@/data/hours';
import { useStore } from '@/store/useStore';
import type { Contact, ID, TriggerKind, Workflow } from '@/types';

export interface Event { at: number; who: ID; /** Does it, and says in words what happened. */ run: () => string; /** The automation for this is there, but switched off: then nothing follows, and it says so. */ off?: string }
/** What customers do anyway, whether something answers or not. */
const ANYWAY: TriggerKind[] = ['call.missed', 'form.submitted', 'message.in', 'appointment.noshow', 'appointment.cancelled'];
const store = () => useStore.getState();
const name = (c: Contact) => `${c.firstName} ${c.lastName}`;

/** Moments in the days ahead: never on Friday after noon, never on Saturday. Calls and messages also come at night. */
function moments(count: number, start: number, night: boolean): number[] {
  const out: number[] = [], hours = night ? [680, 1235, 830, 1290, 595, 945] : [640, 830, 960, 595, 905, 720], from = Date.now() + 50 * MIN;
  if (start === 0 && isOpen(from) && isOpen(from + 90 * MIN)) out.push(from);
  for (let i = out.length; out.length < count && i < 30; i++) { const day = addDays(startOfDay(Date.now()), 1 + ((start + i * 2) % 6)), week = new Date(day).getDay(), m = hours[(start + i) % hours.length] + (start % 7) * 6; if (week === 6) { start++; i--; if (start > 60) break; continue; } const t = at(day, week === 5 ? Math.min(m, 690 - i * 10) : m); if (!out.includes(t)) out.push(t); }
  return out.sort((a, b) => a - b);
}

/** Natural things that fall due by the clock need no event, only something that's due. */
function due(kind: TriggerKind, w: Workflow) {
  const s = store(), end = addDays(Date.now(), 6), late = (w.triggers?.find((t) => t.kind === kind)?.minutes ?? 0) * MIN, day = (n: number) => { let d = addDays(startOfDay(Date.now()), n); while (!OPEN[new Date(d).getDay()]) d = addDays(d, 1); return at(d, 600 + n * 17); };
  if (kind === 'invoice.overdue') { const open = s.invoices.filter((v) => v.status === 'sent' || v.status === 'overdue'), soon = open.filter((v) => +new Date(v.dueAt) + late > Date.now() && +new Date(v.dueAt) + late < end); if (soon.length < 2) open.filter((v) => !soon.includes(v)).slice(0, 3).forEach((v, i) => useStore.setState((x) => ({ invoices: x.invoices.map((y) => (y.id === v.id ? { ...y, status: 'sent', dueAt: new Date(day(1 + i * 2) - late).toISOString() } : y)) }))); }
  if (kind === 'list.date') useStore.setState((x) => ({ lists: x.lists.map((l) => { const f = l.fields.find((y) => y.type === 'date' && y.name === w.triggers!.find((t) => t.kind === kind)?.only) ?? l.fields.find((y) => y.type === 'date'); return !f ? l : { ...l, rows: l.rows.map((r, i) => (i % 2 || i > 4 ? r : { ...r, values: { ...r.values, [f.id]: new Date(day(1 + i) + (late || 30 * 1440 * MIN)).toISOString() } })) }; }) }));
  if (kind === 'deal.still') s.opportunities.filter((o) => o.status === 'open').slice(0, 3).forEach((o, i) => useStore.setState((x) => ({ opportunities: x.opportunities.map((y) => (y.id === o.id ? { ...y, updatedAt: new Date(day(1 + i * 2) - (w.triggers?.find((t) => t.kind === kind)?.minutes ?? 10080) * MIN).toISOString() } : y)) })));
}

export function weekEvents(flows: Workflow[], single: boolean): Event[] {
  const s = store(), busy = new Set(s.runs.filter((r) => !r.endedAt).map((r) => r.contactId)), people = s.contacts.filter((c) => !c.dnd && !busy.has(c.id) && c.phone), events: Event[] = [], on = (w: Workflow) => single || w.status === 'published', kinds = [...new Set(flows.flatMap((w) => (w.triggers ?? []).filter((t) => on(w) || ANYWAY.includes(t.kind)).map((t) => t.kind)))]; let p = 7;
  const next = (fits?: (c: Contact) => boolean) => { for (let i = 0; i < people.length; i++) { const c = people[(p += 5) % people.length]; if ((!fits || fits(c)) && !events.some((e) => e.who === c.id)) return c; } return people[p % people.length]; };
  kinds.forEach((kind, k) => {
    const all = flows.filter((x) => x.triggers?.some((t) => t.kind === kind)), w = all.find(on) ?? all[0], had = events.length, only = w.triggers!.find((t) => t.kind === kind)!.only, many = single ? 4 : kind === 'call.missed' ? 3 : kind === 'form.submitted' || kind === 'message.in' ? 2 : 1, night = kind === 'call.missed' || kind === 'form.submitted' || kind === 'message.in';
    const put = (fits: ((c: Contact) => boolean) | undefined, run: (c: Contact, i: number) => string) => moments(many, k, night).forEach((t, i) => { const c = next(fits); if (c) events.push({ at: t, who: c.id, run: () => run(c, i) }); });
    const come = s.appointments.filter((a) => a.status === 'confirmed' && !a.blocked && +new Date(a.startTime) > Date.now() + 60 * MIN && +new Date(a.startTime) < addDays(Date.now(), 6) && s.contacts.some((c) => c.id === a.contactId && !c.dnd));
    const service = (i: number) => s.products.filter((x) => x.kind === 'service')[i % 4]?.name ?? '';
    switch (kind) {
      case 'call.missed': put(undefined, (c) => { store().missCall(c.id); return 'Called. Nobody picked up.'; }); break;
      case 'message.in': put(undefined, (c, i) => { const words = ['Hi, are you open on Sunday?', 'How much is it, about?', 'Can somebody call me?', 'Is it ready?'][i % 4], own = !i && w.triggers!.find((t) => t.kind === kind)!.says ? store().sampleFor(w) : ''; if (own) { store().hear(c.id, own, only ? { channel: only as 'sms' } : undefined); return `Wrote: "${own}"`; } store().hear(c.id, words, only ? { channel: only as 'sms' } : undefined); return `Wrote: "${words}"`; }); break;
      case 'form.submitted': put(undefined, (c, i) => { const f = s.forms.find((x) => !only || x.name === only) ?? s.forms[0]; if (!f) { store().emit('form.submitted', { contactId: c.id }); return 'Filled in the form.'; } store().submitForm(f.id, Object.fromEntries(f.fields.map((q) => [q.id, /name/i.test(q.name) ? name(c) : /phone|number/i.test(q.name) ? c.phone : /mail/i.test(q.name) ? c.email : q.options?.[0] ?? (/what|need|about/i.test(q.name) ? service(i) : '')]))); return `Filled in "${f.name}" on the website.`; }); break;
      case 'appointment.noshow': come.filter((_, i) => i % 3 === 1).slice(0, single ? 3 : 1).forEach((a) => events.push({ at: +new Date(a.startTime) + 20 * MIN, who: a.contactId, run: () => { store().updateAppointment(a.id, { status: 'no_show' }); return `Didn't come to ${a.title}.`; } })); break;
      case 'appointment.cancelled': come.filter((_, i) => i % 3 === 2).slice(0, single ? 3 : 1).forEach((a) => { const t = nextOpen(+new Date(a.startTime) - 5 * 60 * MIN, OPEN); events.push({ at: Math.max(Date.now() + 60 * MIN, Math.min(t, +new Date(a.startTime) - 30 * MIN)), who: a.contactId, run: () => { store().updateAppointment(a.id, { status: 'cancelled' }); return `Cancelled ${a.title}.`; } }); }); break;
      case 'appointment.booked': put(undefined, (c, i) => { const t = nextOpen(addDays(Date.now(), 2), OPEN); store().addAppointment({ calendarId: s.calendars[0].id, contactId: c.id, title: service(i), startTime: new Date(t).toISOString(), endTime: new Date(t + 45 * MIN).toISOString() }); return `Booked ${service(i)}.`; }); break;
      case 'contact.created': put(undefined, (c) => { store().emit('contact.created', { contactId: c.id }); return 'Is a new customer.'; }); break;
      case 'tag.added': put(undefined, (c) => { const tag = only ?? 'new'; store().removeTagFromContacts([c.id], tag); store().addTagToContacts([c.id], tag); return `Got the tag "${tag}".`; }); break;
      case 'deal.stage': case 'deal.won': case 'deal.lost': {
        const pipe = s.pipelines.find((x) => x.stages.some((y) => y.name.toLowerCase() === only?.toLowerCase())) ?? s.pipelines[0], n = pipe.stages.length, to = pipe.stages.find((y) => y.name.toLowerCase() === only?.toLowerCase()) ?? pipe.stages[kind === 'deal.won' ? n - 2 : kind === 'deal.lost' ? n - 1 : Math.min(2, n - 3)];
        const open = s.opportunities.filter((o) => o.pipelineId === pipe.id && o.status === 'open' && o.stageId !== to.id && s.contacts.some((c) => c.id === o.contactId && !c.dnd)), t = moments(many, k, false); t.forEach((m, i) => { const o = open[(i * 3) % Math.max(1, open.length)]; if (o && !events.some((e) => e.who === o.contactId)) events.push({ at: m, who: o.contactId, run: () => { store().moveOpportunity(o.id, to.id); return `Deal moved to ${to.name}.`; } }); }); break;
      }
      case 'deal.created': put(undefined, (c, i) => { store().addOpportunity({ name: `${name(c)}, ${service(i).toLowerCase()}`, contactId: c.id, pipelineId: s.pipelines[0].id, stageId: s.pipelines[0].stages[0].id }); return 'A new deal.'; }); break;
      case 'invoice.sent': case 'invoice.paid': { const l = s.invoices.filter((v) => (kind === 'invoice.sent' ? v.status === 'draft' : v.status === 'sent' || v.status === 'overdue')); moments(Math.min(many, l.length), k, false).forEach((t, i) => events.push({ at: t, who: l[i].contactId, run: () => { if (kind === 'invoice.sent') { store().sendInvoice(l[i].id); return `Got ${l[i].number}.`; } store().payInvoice(l[i].id, 'card'); return `Paid ${l[i].number}.`; } })); break; }
      case 'estimate.sent': case 'estimate.accepted': { const l = s.estimates.filter((e) => (kind === 'estimate.sent' ? e.status === 'draft' : e.status === 'sent')), any = l.length ? l : s.estimates; moments(Math.min(many, any.length), k, false).forEach((t, i) => events.push({ at: t, who: any[i].contactId, run: () => { if (kind === 'estimate.sent') { store().sendEstimate(any[i].id); return `Got ${any[i].number}.`; } store().answerEstimate(any[i].id, true); return `Said yes to ${any[i].number}.`; } })); break; }
      case 'document.signed': { const l = s.papers.filter((d) => d.status !== 'completed'); moments(Math.min(many, l.length), k, false).forEach((t, i) => events.push({ at: t, who: l[i].contactId, run: () => { store().signPaper(l[i].id); return `Signed "${l[i].title}".`; } })); break; }
      case 'review.received': put(undefined, (c, i) => { const rating = Number(only) || [5, 2, 5, 4][i % 4]; store().addReview({ contactId: c.id, rating, text: rating > 3 ? 'Quick, friendly, and they pick up the phone.' : 'I waited a long time and nobody told me why.' }); return `Wrote a review, ${rating} star${rating === 1 ? '' : 's'}.`; }); break;
      case 'request.created': put(undefined, (c, i) => { store().addRequest({ contactId: c.id, title: service(i) }); return `Asked for ${service(i)}.`; }); break;
      case 'job.status': { const l = s.jobs.filter((j) => !j.closed && !j.cancelled && !j.siteOf); moments(Math.min(many, l.length), k, false).forEach((t, i) => events.push({ at: t, who: l[i].contactId, run: () => { store().updateJob(l[i].id, { closed: true }); return `${l[i].title} is done.`; } })); break; }
      case 'visit.status': { const l = s.visits.filter((v) => v.status === 'pending' && isOpen(+new Date(v.start) - 30 * MIN) && +new Date(v.start) > Date.now() + 40 * MIN && +new Date(v.start) < addDays(Date.now(), 6)).sort((a, b) => +new Date(a.start) - +new Date(b.start)), step = Math.max(1, Math.floor(l.length / (single ? 4 : 2))); l.filter((_, i) => i % step === 0).slice(0, single ? 4 : 2).forEach((v) => { const job = s.jobs.find((j) => j.id === v.jobId); if (job) events.push({ at: only === 'completed' ? +new Date(v.end) : +new Date(v.start) - (only === 'checkedin' ? 0 : 20 * MIN), who: job.contactId, run: () => { store().setVisitStatus(v.id, (only as 'onway') || 'onway'); return `${v.title}: ${only === 'completed' ? 'done' : only === 'checkedin' ? 'somebody is there' : 'somebody is on the way'}.`; } }); }); break; }
      case 'ticket.created': put(undefined, (c) => { store().addTicket({ title: 'Something isn\'t right', contactId: c.id }); return 'Opened a ticket.'; }); break;
      case 'birthday': put(undefined, (c) => { store().emit('birthday', { contactId: c.id }); return 'Has a birthday.'; }); break;
      case 'invoice.overdue': case 'deal.still': case 'list.date': if (single) due(kind, w); break;
      default: break;
    }
    if (!on(w)) events.slice(had).forEach((e) => { e.off = w.name; });
  });
  return events.filter((e) => { const d = new Date(e.at); return d.getDay() !== 6 && !(d.getDay() === 5 && d.getHours() >= 13); }).sort((a, b) => a.at - b.at);
}

/** How somebody answers, by what it was about. */
export function answerTo(kind: TriggerKind | undefined, n: number, about = ''): string {
  if (/\b(?:insurance paper|paper|document|certificate|licen[sc]e)\b/i.test(about) && /\b(?:ended|ends|missing|send|new one)\b/i.test(about)) return ['I just called my agent, here is the new one', 'Oh, I\'ll send it over today'][n % 2]; if (/\b(?:come back|return)\b/i.test(about) && kind === 'deal.stage') return 'OK, thank you for letting me know';
  const say: Partial<Record<TriggerKind, string[]>> = {
    'call.missed': ['Hi, thank you for writing. Can somebody call me after 3?', 'Yes, I need a time this week'], 'appointment.before': ['C', 'I\'ll be there'], 'appointment.noshow': ['Sorry! Can I come on Tuesday?'], 'deal.stage': ['Yes, looks good. When can you start?', 'I asked at home, we want it'], 'invoice.overdue': ['Oh sorry, I\'ll pay it today'], 'form.submitted': ['Thank you! After 4 is best'], 'appointment.done': ['Very happy, thank you!'],
  };
  const l = (kind && say[kind]) ?? ['Yes, thank you!', 'Good, thanks for letting me know']; return l[n % l.length];
}
